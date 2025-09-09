import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute, ParamMap } from '@angular/router';
import { HttpClient } from '@angular/common/http';

import { AuthenticationService } from '../../common/authenticationService';
import { LoadingService } from '../../common/commonService';
import { environment } from '../../environments/environment';
import { orderBy } from 'lodash';
import { switchMap } from 'rxjs/operators';
import { CoreService } from '../../common/coreService';

@Component({
    selector: 'app-topic-list',
    templateUrl: './topic-list.component.html',
    styleUrls: ['./topic-list.component.scss']
})
export class TopicListComponent implements OnInit {

    data: any[] = [];
    schedule: any = {};
    school = '';

    currentServiceId;
    currentSchoolClassId;
    currentScheduleId;

    isTeacher = false;

    orderBy = 'title';
    order = 'asc';

    constructor(
        private router: Router,
        private http: HttpClient,
        private service: CoreService,
        private auth: AuthenticationService,
        private loading: LoadingService,
        private route: ActivatedRoute,
    ) { }

    async ngOnInit() {
        this.loading.setIsLoading$(true);

        let url = this.router.url;
        if(url.indexOf('teacher') > -1) {
            this.isTeacher = true;
        }

        this.route.paramMap.pipe(
            switchMap((params: ParamMap) => {

                this.currentServiceId = params.get('serviceId');
                this.currentSchoolClassId = params.get('schoolClassId');
                this.currentScheduleId = params.get('scheduleId');

                return this.getLearningProgressPromise(
                    params.get('serviceId'),
                    params.get('schoolClassId'),
                    params.get('scheduleId')
                );
            })
        ).subscribe(result => {
            let promiseData = result as any;
            if( promiseData.aggregations &&
                promiseData.aggregations.objectname &&
                promiseData.aggregations.objectname.buckets) {
                this.data =  promiseData.aggregations.objectname.buckets
                    .map((item, index) => {
                        const answers = item.success && item.success.buckets ? item.success.buckets : [];
                        const correctAnswers = (answers.find(answer => answer['key_as_string'] === 'true') || {})['doc_count'] || 0;
                        const wrongAnswers = (answers.find(answer => answer['key_as_string'] !== 'true') || {})['doc_count'] || 0;
                        return {
                            title: item.key,
                            interactionTypeName: item.interactionTypeName.buckets[0].key,
                            key: item.TopicId.buckets[0].key,
                            avgTime: item.time_on_page.avg_as_string,
                            numberOfAnswers: correctAnswers + wrongAnswers,
                            numberOfCorrectAnswers: +correctAnswers,
                            numberOfWrongAnswers: +wrongAnswers,
                            ratioOfCorrectAnswers: Math.round(correctAnswers / (correctAnswers + wrongAnswers) * 100) || 0,
                        };
                    });

                this.data = orderBy(this.data, [this.orderBy], [this.order]);
            }

            this.getClassInfo();
            this.getSchedule();

            this.loading.setIsLoading$(false);
        });
    }

    private getClassInfo() {
        this.service.post(`SchoolClass`, {
            ticket: this.auth.getTicket(),
        }).subscribe((result: any[]) => {
            let data:any = result.filter((item) => { return item.SchoolClassId === this.currentSchoolClassId});
            data = data ? data[0] : {};
            this.school = `${ data.SchoolName } ${ data.SchoolClassName }`
        }, () => {}, () => {
        });
    }

    sort(key) {
        if(this.orderBy === key) {
            this.order = {
                asc: 'desc',
                desc: 'asc',
            }[this.order] || 'asc';
        } else {
            this.orderBy = key;
        }

        this.data = orderBy(this.data, [this.orderBy], [this.order]);
    }

    private getSchedule() {
        this.service.post('Schedule', {
            ScheduleId: this.currentScheduleId
        }).subscribe((result: any[]) => {
            this.schedule = result && result.length > 0 ? result[0] : {};
        }, () => {}, () => {
            this.loading.setIsLoading$(false);
        });
    }

    goBack() {
        if(this.isTeacher) {
            this.router.navigate(['/learning-progress', 'teacher']);
        } else {
            this.router.navigate(['/learning-progress', 'student']);
        }
    }

    private getLearningProgressPromise(serviceId, schoolClassId, ScheduleId) {
        return this.http.post(`${ environment.elasticSearchUrl }xapi/_search`, {
            "query": {
                "bool": {
                    "must": [
                        {
                            "match": {
                                "context.service.serviceId.keyword": serviceId
                            }
                        }, {
                            "match": {
                                "context.schoolClass.schoolClassId.keyword": schoolClassId
                            }
                        }, {
                            "match": {
                                "context.schedule.scheduleId.keyword": ScheduleId
                            }
                        }
                    ]
                }
            },
            "size": 0,
            "aggs": {
                "objectname": {
                    "terms": {
                        "field": "object.definition.name.zh-TW.keyword"
                    },
                    "aggs": {
                        "TopicId": {
                            "terms": {
                                "field": "object.id.keyword"
                            }
                        },
                        "interactionTypeName": {
                            "terms": {
                                "field": "object.definition.interactionTypeName.zh-TW.keyword"
                            }
                        },
                        "success": {
                            "terms": {
                                "field": "result.success"
                            }
                        },
                        "time_on_page": {
                            "stats": {
                                "field": "context.time_on_page"
                            }
                        }
                    }
                }
            }
        });
    }

}
