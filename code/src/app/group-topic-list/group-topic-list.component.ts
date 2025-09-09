import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { LoadingService } from '../../common/commonService';
import { environment } from '../../environments/environment';

@Component({
    selector: 'app-group-topic-list',
    templateUrl: './group-topic-list.component.html',
    styleUrls: ['./group-topic-list.component.scss']
})
export class GroupTopicListComponent implements OnInit {

    currentServiceId;
    currentSchoolClassId;
    currentScheduleId;
    currentGroupCount;
    data: any = {}

    constructor(
        private route: ActivatedRoute,
        private http: HttpClient,
        private loading: LoadingService,
    ) { }

    ngOnInit() {
        this.route.paramMap.subscribe(params => {
            this.currentServiceId = params.get('serviceId');
            this.currentSchoolClassId = params.get('schoolClassId');
            this.currentScheduleId = params.get('scheduleId');
            this.currentGroupCount = params.get('groupCount');

            this.getLearningProgressPromise(
                params.get('serviceId'),
                params.get('schoolClassId'),
                params.get('scheduleId'),
                params.get('groupCount'),
            );
        });
    }

    private getLearningProgressPromise(serviceId, schoolClassId, ScheduleId, groupCount) {
        this.loading.setIsLoading$(true);

        this.http.post(`${ environment.elasticSearchUrl }personal/_search`, { 
            "query": {
                "bool": {
                    "must": [
                        { "match": { "ServiceId": serviceId } },
                        { "match": { "SchoolClassId": schoolClassId } },
                        { "match": { "ScheduleId": ScheduleId } }
                    ]
                }
            }
        }).subscribe((data:any) => {
            this.data = data.hits.total.value > 0 ?
                data.hits.hits
                    .map(item => item._source)
                    .filter(item => item.GroupCount === +groupCount) 
                : 
                [];
            this.data
            this.loading.setIsLoading$(false);
        });
    }
}
