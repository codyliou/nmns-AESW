import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

import { AuthenticationService } from '../../common/authenticationService';
import { LoadingService } from '../../common/commonService';
import { environment } from '../../environments/environment';
import { groupBy, sortBy, uniq, valuesIn } from 'lodash';
import CONSTANT from '../../common/constant';

@Component({
    selector: 'app-learning-progress',
    templateUrl: './learning-progress.component.html',
    styleUrls: ['./learning-progress.component.scss']
})
export class LearningProgressComponent implements OnInit {

    public isTeacher: boolean = false;
    data: any[] = [];
    private originalData: any[] = [];
    public ServiceTitleList:string[] = [];
    public currentServiceTitle = '';
    public SERVICE_TITLE = CONSTANT.SERVICE_TITLE;
    public isTeacherStudentLearning = false;
    public isProgressing = true;
    public currentSysid = this.auth.getUser().sysid;

    constructor(
        private router: Router,
        private http: HttpClient,
        private auth: AuthenticationService,
        private loading: LoadingService,
    ) { }

    async ngOnInit() {
        let delay = 1000;

        this.currentSysid = this.auth.getUser().sysid;

        this.loading.setIsLoading$(true);

        let url = this.router.url;
        if(url.indexOf('teacher') > -1) {
            this.isTeacher = true;
        }

        setTimeout(async () => {
            let promiseData =  await this.getLearningProgressPromise() as any;
            this.originalData = promiseData.hits.total.value > 0 ? promiseData.hits.hits.map((item) => {
                return item._source;
            }) : [];
            this.ServiceTitleList = uniq(this.originalData.map(item => item.ServiceTitle));
            this.currentServiceTitle = this.ServiceTitleList && this.ServiceTitleList.length > 0 ? this.ServiceTitleList[0] : '';
            this.filterData();

            this.loading.setIsLoading$(false);
        }, delay);
    }

    public filterData() {
        this.isTeacherStudentLearning = this.currentServiceTitle === this.SERVICE_TITLE.TEACHER_STUDENT;

        this.data = this.originalData.filter(item => {
            if(this.isTeacher) {
                return item.ServiceTitle === this.currentServiceTitle &&
                            (
                                this.isProgressing && new Date(item.Schedule.ScheduleCloseTime) >= new Date() ||
                                !this.isProgressing && new Date(item.Schedule.ScheduleCloseTime) < new Date()
                            );
            } else {
                return item.ServiceTitle === this.currentServiceTitle &&
                (
                    this.isProgressing && new Date(item.ScheduleOpenTime) >= new Date() ||
                    !this.isProgressing && new Date(item.ScheduleOpenTime) < new Date()
                );
            }
        }).sort((a, b) => {
            let targetA = this.isTeacher ? a.Schedule.ScheduleCloseTime : a.ScheduleOpenTime;
            let targetB = this.isTeacher ? b.Schedule.ScheduleCloseTime : b.ScheduleOpenTime;

            if(targetA > targetB) {
                return -1;
            } else if(targetA < targetB) {
                return 1;
            } else {
                return 0;
            }
        });

        this.data.forEach(async (item) => {
            const result = await this.http.post(`${environment.elasticSearchUrl}personal/_doc/_search`, {
                query: {
                    bool: {
                        must: [
                            {
                                match: {//需替換SchoolClassId
                                    SchoolClassId: item.SchoolClass.SchoolClassId
                                }
                            },
                            {
                                match: {//需替換ScheduleId
                                    ScheduleId: item.Schedule.ScheduleId
                                }
                            }
                        ]
                    }
                },
                size: 0,
                aggs: {
                    TotalDone: {
                        avg: {
                            field: "Done"
                        }
                    },
                    GroupDone: {
                        terms: {
                            field: "GroupCount"
                        },
                        aggs: {
                            load_avg: {
                                avg: {
                                    field: "Done"
                                }
                            }
                        }
                    }
                }
            }).toPromise() as any;

            item.Schedule = {
                ...item.Schedule,
                TotalDone: result.aggregations.TotalDone.value || 0,
            };
        });
    }

    async search(item: any) {
        let keyword = '';
        if(this.isTeacher) {
            keyword = item.Schedule &&
                      item.Schedule.ScheduleKeyword &&
                      item.Schedule.ScheduleKeyword.length &&
                      item.Schedule.ScheduleKeyword.length > 0 ?
                      item.Schedule.ScheduleKeyword[0] : '';
        } else {
            let promiseData =  await this.getStudentKeywordPromise(item.ScheduleId) as any;
            keyword = promiseData.hits.total.value > 0 ? promiseData.hits.hits[0]._source.Schedule.ScheduleKeyword : '';
        }
        const url = `http://dmservice.nmns.edu.tw/search/Search.aspx?q=${ keyword }`;
        window.open(url);
    }

    private async getLearningProgressPromise() {
        let key = this.isTeacher ? 'SchoolClass.Teacher.sysid' : 'sysid';
        let url = this.isTeacher ? 'schedule/_search' : 'personal/_search';
        let sortKey = this.isTeacher ? 'Schedule.ScheduleCloseTime' : 'ScheduleOpenTime';
        let source = this.isTeacher ?
            ["ServiceId","ServiceTitle","Schedule.ScheduleId","Schedule.ScheduleCloseTime","Schedule.Title","Schedule.ScheduleKeyword","Schedule.StudentCount","Schedule.TotalDone","SchoolClass.SchoolClassId","SchoolClass.TotalGrouptCount","SchoolClass.SchoolName","SchoolClass.Grade","SchoolClass.SchoolClassName"] :
            ["ServiceTitle","ServiceId","Title","ScheduleOpenTime","ScheduleCloseTime","ScheduleId","SchoolClassId","Done","GroupCount"];
        return this.http.post(`${ environment.elasticSearchUrl }${ url }`, {
            "query": {
                "bool": {
                    "must": [
                        { "match": { [key] : this.auth.getUser().sysid } }
                    ]
                }
            },
            "_source": source,
            "sort":{ [sortKey] :{"order":"desc"}},
            "size": "10000"
        }).toPromise();
    }

    private async getStudentKeywordPromise(scheduleId) {
        return this.http.post(`${ environment.elasticSearchUrl }schedule/_search`, {
            "query": {
                "bool": {
                  "must": [
                    { "match": { "Schedule.ScheduleId": scheduleId } }
                  ]
                }
              },
              "_source": ["Schedule.ScheduleKeyword"]
            }).toPromise();
    }

}
