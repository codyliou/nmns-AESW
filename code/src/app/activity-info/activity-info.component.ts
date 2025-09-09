import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CoreService } from '../../common/coreService';
import { environment } from '../../environments/environment';
import CONSTANT from './../../common/constant';
import { LoadingService } from '../../common/commonService';
import { AuthenticationService } from '../../common/authenticationService';

declare var $;

@Component({
    selector: 'app-activity-info',
    templateUrl: './activity-info.component.html',
    styleUrls: ['./activity-info.component.scss']
})
export class ActivityInfoComponent implements OnInit {

    currentScheduleId;
    currentServiceId;
    calendarScheduleId;
    data;
    SCHEDULE_TYPE_ENABLE = CONSTANT.SCHEDULE_TYPE.ENABLE;
    showLearningForm = false;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private http: CoreService,
        private loading: LoadingService,
        private auth: AuthenticationService,
    ) { }

    ngOnInit() {
        this.loading.setIsLoading$(true);

        this.route.paramMap.subscribe(params => {
            this.currentScheduleId = params.get('scheduleId');
            this.currentServiceId = params.get('serviceId');
            this.calendarScheduleId = params.get('calendarScheduleId');
            this.getData(params.get('scheduleId'));
        });
    }

    private getData(id) {
        this.http.post('Schedule', {
            ScheduleId: id
        }).subscribe((result: any[]) => {
            this.data = result && result.length > 0 ? result[0] : {};

            this.showLearningForm = this.data.ServiceTitle === CONSTANT.SERVICE_TITLE.TEACHER_STUDENT;
        }, () => {}, () => {
            this.loading.setIsLoading$(false);
        });
    }

    nextStep() {
        if(this.data.disable) return;

        if(!this.auth.getUser()) {
            $('#loginModalCenter').modal('toggle');
            return;
        }

        if(this.auth.getUser().UserType !== 'TEACHER') {
            $('#shouldBeTeacherModal').modal('toggle');
            return;
        }

        this.router.navigate(['/reservation-form', this.currentServiceId, this.calendarScheduleId, this.currentScheduleId]);
    }

}
