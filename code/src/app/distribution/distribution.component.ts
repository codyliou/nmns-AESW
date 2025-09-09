import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CoreService } from '../../common/coreService';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { switchMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { forkJoin } from 'rxjs';
import { groupBy, sortBy, uniqBy ,remove } from 'lodash';
import { DistributionResponseModel, Schedule, SchoolClass, Distribution } from '../../common/model';
import CONSTANT from './../../common/constant';
import { AuthenticationService } from '../../common/authenticationService';
import { LoadingService } from '../../common/commonService';

declare var $;

@Component({
    selector: 'app-distribution',
    templateUrl: './distribution.component.html',
    styleUrls: ['./distribution.component.scss']
})
export class DistributionComponent implements OnInit {

    public data: DistributionResponseModel = {
        Schedule: {} as Schedule,
        SchoolClass: {} as SchoolClass,
        Distribution: [],
    };
    public students = {};
    public distributeResult = '';
    public TOPIC_TYPE = CONSTANT.TOPIC_TYPE;
    public currentSchoolClassId;
    public currentScheduleId;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private http: CoreService,
        private chRef: ChangeDetectorRef,
        private auth: AuthenticationService,
        private loading: LoadingService,
    ) { }

    ngOnInit() {
        this.loading.setIsLoading$(true);

        this.route.paramMap.pipe(
            switchMap((params: ParamMap) => forkJoin(
                this.getDistributionPromise(params.get('scheduleId'), params.get('schoolClassId')),
                this.getSchoolClassGroupPromise(params.get('scheduleId'), params.get('schoolClassId'))
            ))
        ).subscribe(([distribution, schoolClassGroup]: [DistributionResponseModel, SchoolClass]) => {
            this.data = distribution;
            this.data.SchoolClass = schoolClassGroup[0];
            this.students = groupBy(schoolClassGroup[0].Studentgroup, 'GroupCount');

            (this.data.Distribution).forEach(distribution => {
                distribution.Topic = sortBy(distribution.Topic, ['Sort']);
            });

            this.loading.setIsLoading$(false);
        });
    }

    private getSchoolClassGroupPromise(scheduleId, schoolClassId) {
        this.currentSchoolClassId = schoolClassId;
        this.currentScheduleId = scheduleId;

        if (environment.production) {
            return this.http.post(`SchoolClassScheduleGroupClass`, {
                ticket: this.auth.getTicket(),
                SchoolClassId: schoolClassId,
                ScheduleId: scheduleId
            }).toPromise();
        } else {
            return this.http.get(`SchoolClassGroup`).toPromise();
        }
    }

    private getDistributionPromise(scheduleId, schoolClassId) {
        this.currentSchoolClassId = schoolClassId;
        this.currentScheduleId = scheduleId;
        
        if (environment.production) {
            return this.http.post(`Distribution`, {
                ticket: this.auth.getTicket(),
                ScheduleId: scheduleId,
                SchoolClassId: schoolClassId,
            }).toPromise();
        } else {
            return this.http.get(`Distribution`).toPromise();
        }
    }

    public selectAllTopics() {
        let schedule = this.data.Schedule;
        schedule.Topic = schedule.Topic.map((item) => {
            item.Checked = true;
            return item;
        });
    }

    public cancelAllTopics() {
        let schedule = this.data.Schedule;
        schedule.Topic = schedule.Topic.map((item) => {
            item.Checked = false;
            return item;
        });
    }

    public selectAllGroups() {
        let group = this.data.Distribution;
        group = group.map((item) => {
            item.Checked = true;
            return item;
        });
    }

    public cancelAllGroups() {
        let group = this.data.Distribution;
        group = group.map((item) => {
            item.Checked = false;
            return item;
        });
    }

    public dropTopic(event: CdkDragDrop<any>, group: any[]) {
        moveItemInArray(group, event.previousIndex, event.currentIndex);
        group = group.map((item, index) => {
            item.Sort = index + 1;
            return item;
        });
    }

    public cancelTopic(topics, topic) {
        remove(topics, item => item.TopicId === topic.TopicId);
    }

    public resetDistribution() {
        this.data.Distribution = this.data.Distribution.map(group => {
            return {
                ...group,
                Checked: false,
                IsOpen: false,
                Topic: [],
            } as Distribution;
        });
        
        this.data.Schedule.Topic.forEach(topic => {
            topic.Checked = false;
        });
    }

    public isDistributed(topic): boolean {
        return (topic.Cooperative as any[]).every(item => item.sysid && item.sysid.length > 0);
    }

    // 分配完成
    public async distribute() {
        let nonAssignedCooperative = this.data.Distribution.some((group) => {
            return group.Topic.some((topic) => {
                return topic.Cooperative && topic.Cooperative.some((cooperative) => { return !cooperative.sysid; });
            });
        });

        if(nonAssignedCooperative) return;

        if (environment.production) {
            let result = await this.http.post(`DistributionAdd`, {
                ticket: this.auth.getTicket(),
                ScheduleId: this.currentScheduleId,
                SchoolClassId: this.currentSchoolClassId,
                Distribution: this.data.Distribution
            }).toPromise<any>();

            if(result.Success) {
                this.router.navigate(['/schedule']);
            } else {
                this.distributeResult = result.Message;
                $('#distributeResult').modal('toggle');
            }
        } else {
            console.log(this.data.Distribution);
            this.router.navigate(['/schedule']);
        }
    }

    // 分配題目
    public assignTopics() {
        let topics:any[] = this.data.Schedule.Topic.filter(topic => topic.Checked);

        this.data.Distribution.forEach(group => {
            if(!group.Checked) return;

            // clone topic 為了指定共學題到不同組別 指定學生會同不影響的issue
            var clonedTopics = JSON.parse(JSON.stringify(topics))
            let uniqTopics = uniqBy(group.Topic.concat(clonedTopics), 'TopicId');
            let sortedTopics = uniqTopics.map((topic, index) => {
                topic.Sort = index + 1;
                return topic;
            });
            group.Topic = sortedTopics;
            group.IsOpen = true;
            this.collapse(group.GroupNumber);
        });
    }

    // 全部分配
    public assignAllTopics() {
        this.data.Distribution.forEach(group => {
            // clone topic 為了指定共學題到不同組別 指定學生會同不影響的issue
            var clonedTopics = JSON.parse(JSON.stringify(this.data.Schedule.Topic))
            let uniqTopics = uniqBy(group.Topic.concat(clonedTopics), 'TopicId');
            let sortedTopics = uniqTopics.map((topic, index) => {
                topic.Sort = index + 1;
                return topic;
            });
            group.Topic = sortedTopics;
            group.IsOpen = true;
            this.collapse(group.GroupNumber);
        });
    }

    public goTopic(item) {
        window.open(`${ document.baseURI }topic-view/${ item.TopicId }`, '_blank');
        // if(item.TopicType !== CONSTANT.TOPIC_TYPE.COOPERATIVE &&
        //     item.TopicType !== CONSTANT.TOPIC_TYPE.GROUP) {
        //     window.open(`${ document.baseURI }topic-view/${ item.TopicId }`, '_blank');
        // }
    }
    
    private collapse(groupNumber) {
        $(`#collapse_${groupNumber}`).collapse('show');
    }
}
