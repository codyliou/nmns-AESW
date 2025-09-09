import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { LoadingService } from '../../common/commonService';
import { environment } from '../../environments/environment';
import { flatMap, groupBy, uniq } from 'lodash';
import { AuthenticationService } from '../../common/authenticationService';
import CONSTANT from '../../common/constant';
import { CoreService } from '../../common/coreService';

@Component({
    selector: 'app-creation-from-group',
    templateUrl: './creation-from-group.component.html',
    styleUrls: ['./creation-from-group.component.scss']
})
export class CreationFromGroupComponent implements OnInit {

    isFromGroupRecord = false;

    currentServiceId;
    currentSchoolClassId;
    currentScheduleId;
    currentTopicId;
    currentGroup;
    topicList = [];
    topicInfoList: any = {};

    data: any = {};
    info: any = {};

    isTeacher = false;
    TOPIC_TYPE_PHOTO = CONSTANT.TOPIC_TYPE.PHOTO;
    TOPIC_TYPE_IMAGE = CONSTANT.TOPIC_TYPE.IMAGE;
    TOPIC_TYPE_VIDEO = CONSTANT.TOPIC_TYPE.VIDEO;

    constructor(
        private route: ActivatedRoute,
        private http: HttpClient,
        private coreService: CoreService,
        private loading: LoadingService,
        private router: Router,
        private auth: AuthenticationService,
    ) { }

    ngOnInit() {

        let url = this.router.url;
        if (url.indexOf('group') > -1) {
            this.isFromGroupRecord = true;
        }

        setTimeout(() => {
            this.isTeacher = this.auth.getUser().Identity === CONSTANT.USER_TYPE.TEACHER;
            this.promiseData();
        }, 1250);
    }

    private promiseData() {
        this.route.paramMap.subscribe(params => {
            this.currentServiceId = params.get('serviceId');
            this.currentSchoolClassId = params.get('schoolClassId');
            this.currentScheduleId = params.get('scheduleId');
            this.currentTopicId = params.get('topicId');

            if (this.isFromGroupRecord) {
                this.currentGroup = params.get('groupCount');
            }

            this.getLearningProgressPromise(
                params.get('serviceId'),
                params.get('schoolClassId'),
                params.get('scheduleId'),
                this.isFromGroupRecord ? this.currentGroup : undefined,
                params.get('topicId'),
            );
        });
    }


    private getLearningProgressPromise(serviceId, schoolClassId, ScheduleId, currentGroup?, topicId?) {
        this.loading.setIsLoading$(true);

        let params: any = this.isTeacher ? {
            "_source": ["sysid", "Name", "GroupCount", "Topic"],
            "size": 100,
            "query": {
                "bool": {
                    "must": [
                        { "match": { "ScheduleId": `${ScheduleId}` } },  //帶入ScheduleId
                        { "match": { "SchoolClassId": `${schoolClassId}` } },  //帶入SchoolClassId
                        { "match": undefined },  //如果依分組則帶入組數，依題目則不用帶入,整行刪除
                        // {"nested": {"path": "Topic",
                        // "query": {"bool": { "must": []} },  //帶入TopicId
                        //         "inner_hits": { "highlight": {"fields": {} } } } } 
                    ]
                }
            }
        } : {
            "_source": ["sysid", "Name", "GroupCount", "Topic"],
            "size": 100,
            "query": {
                "bool": {
                    "must": [
                        {
                            "match": {
                                "sysid": `${this.auth.getUser().sysid}`
                            }
                        },  //學生則多加入sysid
                        { "match": { "ScheduleId": `${ScheduleId}` } }, //帶入ScheduleId
                        { "match": { "SchoolClassId": `${schoolClassId}` } },  //帶入SchoolClassId
                        // {
                        //     "nested": {
                        //         "path": "Topic",
                        //         "query": {
                        //             "bool": { 
                        //                 "must": []
                        //             }
                        //         },  //帶入TopicId
                        //         "inner_hits": { 
                        //             "highlight": {
                        //                 "fields": {}
                        //             }
                        //         } 
                        //     } 
                        // }
                    ]
                }
            }
        };

        if (currentGroup) {
            params.query.bool.must[2] = { "match": { "GroupCount": `${currentGroup}` } };
        } else {
            params.query.bool.must.splice(2, 1);
        }

        // if(topicId) {
        //     params.query.bool.must[3].nested.query.bool.must.push({
        //         "match": {
        //             "Topic.TopicId": `${ topicId }`
        //         }
        //     })
        // }

        this.http.post(`${environment.elasticSearchUrl}personal/_search`, params).subscribe((data: any) => {
            let result = data.hits.total.value > 0 ?
                flatMap(
                    data.hits.hits
                        .map(item => {
                            return [
                                ...item._source.Topic.map(topic => { return { ...topic, sysid: item._source.sysid, GroupCount: item._source.GroupCount, Name: item._source.Name } }),
                            ];
                        })
                )
                :
                [];

            this.topicList = uniq(result.map(item => item.TopicId), 'TopicId');
            // this.topicList = uniq(this.data.map(item => item.TopicId));
            if (topicId) {
                this.topicList = this.topicList.filter(item => item === topicId);
            }
            this.data = groupBy(result, 'TopicId');
            this.loadTopic(this.topicList);
            this.loading.setIsLoading$(false);

            this.bindTopicInfo(this.topicList);
        });
    }

    private bindTopicInfo(topicIds) {
        if (!topicIds || topicIds.length <= 0) return;

        let topicInfoList = this.topicInfoList;
        topicIds.forEach(id => {
            this.coreService.post(`Topic`, {
                TopicId: id,
            }).subscribe((result: any) => {
                const IsCooperative = result.Cooperative && result.Cooperative.length > 0;
                const Cooperative = IsCooperative ? result.Cooperative : [];
                const GroupTopic = result.GroupTopic ? result.GroupTopic : [];
                topicInfoList[id] = {
                    Title: result.Title,
                    TopicType: result.TopicType,
                    Introduction: result.Introduction,
                    Answer: result.Answer,
                    IsCooperative,
                    Cooperative,
                    GroupTopic
                };

                if (IsCooperative) {
                    this.loadCooperativeGoupData(id, topicInfoList[id]);
                }
            });
        });
    }

    private loadCooperativeGoupData(topicId, target) {
        target.AllCooperatives = [];
        const params = { "_source": ["sysid", "Name", "GroupCount"], "size": 100, "query": { "bool": { "must": [{ "match": { "ScheduleId": this.currentScheduleId } }, { "match": { "SchoolClassId": this.currentSchoolClassId } }, { "nested": { "path": "Topic", "query": { "bool": { "must": [{ "match": { "Topic.TopicId": topicId } }] } }, "inner_hits": { "highlight": { "fields": {} } } } }] } } };
        this.http.post(`${environment.elasticSearchUrl}personal/_search`, params).subscribe((data: any) => {
            const cooperativeTitleList = {};
            const flattern = data.hits.hits.map(item => {
                const hits = item.inner_hits.Topic.hits.hits;
                return hits && hits.length > 0 ?
                    [...hits[0]._source.Cooperative.map(innerItem => {
                        return {
                            ...innerItem,
                            ...item._source,
                        };
                    })] : [];
            }).flat();

            flattern.forEach(item => {
                cooperativeTitleList[item.Title] = cooperativeTitleList[item.Title] || [];
                cooperativeTitleList[item.Title].push(item);
            });

            Object.keys(cooperativeTitleList).forEach(Title => {
                target.AllCooperatives.push({
                    Title,
                    Students: cooperativeTitleList[Title],
                });
            });
        });
    }

    public goBack() {
        if (this.isTeacher) {
            if (this.isFromGroupRecord)
                this.router.navigate(['/group-topic-list', this.currentServiceId, this.currentSchoolClassId, this.currentScheduleId, this.currentGroup]);
            else
                this.router.navigate(['/topic-list', 'teacher', this.currentServiceId, this.currentSchoolClassId, this.currentScheduleId]);
        } else {
            this.router.navigate(['/topic-list', 'student', this.currentServiceId, this.currentSchoolClassId, this.currentScheduleId]);
        }
    }

    public print() {
        window.print();
    }

    private loadTopic(topic) {
        //todo
    }

}
