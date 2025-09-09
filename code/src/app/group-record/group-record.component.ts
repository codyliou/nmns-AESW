import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute, ParamMap } from '@angular/router';
import { HttpClient } from '@angular/common/http';

import { AuthenticationService } from '../../common/authenticationService';
import { LoadingService } from '../../common/commonService';
import { environment } from '../../environments/environment';
import { groupBy, sortBy, uniq, valuesIn, uniqBy } from 'lodash';
import CONSTANT from '../../common/constant';
import { switchMap } from 'rxjs/operators';

@Component({
    selector: 'app-group-record',
    templateUrl: './group-record.component.html',
    styleUrls: ['./group-record.component.scss']
})
export class GroupRecordComponent implements OnInit {

    // 分組紀錄 true 依分組 false
    isTeacher = false;

    private originalData: any[] = [];
    groupList: any[] = [];
    data: any;

    currentServiceId;
    currentSchoolClassId;
    currentScheduleId;

    SERVICE_TYPE_MOBILE = CONSTANT.SERVICE_TYPE_ID.MOBILE;

    constructor(
        private router: Router,
        private http: HttpClient,
        private auth: AuthenticationService,
        private loading: LoadingService,
        private route: ActivatedRoute,
    ) { }

    async ngOnInit() {
        this.loading.setIsLoading$(true);

        let url = this.router.url;
        this.isTeacher = true;
        // if(url.indexOf('teacher') > -1) {
        //     this.isTeacher = true;
        // }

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

            if (this.isTeacher) {
                this.originalData = promiseData.hits.total.value > 0 ? promiseData.hits.hits.map((item) => {
                    return item._source;
                }) : [];
                this.groupList = uniqBy(this.originalData.map(item => {
                    const totalGroupData = this.originalData.filter(group => group.GroupCount === item.GroupCount);
                    const Done = Math.round(totalGroupData.reduce((o, group) => group.Done + o, 0) / totalGroupData.length);
                    return {
                        GroupCount: item.GroupCount,
                        Done,
                    }
                }), 'GroupCount').sort();
                this.data = groupBy(this.originalData, 'GroupCount');
            } else {
                this.originalData = promiseData.hits.total.value > 0 ? promiseData.hits.hits.map((item) => {
                    return item._source;
                }) : [];
                this.groupList = uniqBy(this.originalData.map(item => {
                    const totalGroupData = this.originalData.filter(group => group.GroupCount === item.GroupCount);
                    const Done = Math.round(totalGroupData.reduce((o, group) => group.Done + o, 0) / totalGroupData.length);
                    return {
                        GroupCount: item.GroupCount,
                        Done,
                    }
                }), 'GroupCount').sort();
                this.data = groupBy(this.originalData, 'GroupCount');
            }

            this.loadProcess();

            this.loading.setIsLoading$(false);
        });
    }

    private loadProcess() {
        this.http.post(`${environment.elasticSearchUrl}personal/_doc/_search`, {
            query: {
                bool: {
                    must: [
                        {
                            match: {
                                SchoolClassId: this.currentSchoolClassId
                            }
                        },
                        {
                            match: {
                                ScheduleId: this.currentScheduleId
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
        })
        .toPromise()
        .then(result =>
            (result as any)
                .aggregations
                .GroupDone
                .buckets
                .reduce(
                    (o, item) => ({
                        ...o,
                        [item.key]: item['load_avg'].value,
                    })
                , {})
        )
        .then(processMapper => {
            this.groupList = this.groupList.map(group => ({
                ...group,
                Done: processMapper[+group.GroupCount]
            }));
        });
    }

    private getLearningProgressPromise(serviceId, schoolClassId, ScheduleId) {
        const params = {
            "query": {
                "bool": {
                    "must": [
                        { "match": { "ServiceId.keyword": serviceId } },
                        { "match": { "SchoolClassId.keyword": schoolClassId } },
                        { "match": { "ScheduleId.keyword": ScheduleId } },
                    ],
                },
            },
            "size": 100,
            "sort": { "GroupCount": { "order": "asc" } }
        };
        const url = 'personal/_search';
        return this.http.post(`${environment.elasticSearchUrl}${url}`, params);
    }

}
