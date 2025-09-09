import { Component, OnInit } from '@angular/core';
import { environment } from '../../environments/environment';
import { Tutorial, Response } from '../../common/model';
import { CoreService } from '../../common/coreService';
import { remove } from 'lodash';
import { AuthenticationService } from '../../common/authenticationService';
import { LoadingService } from '../../common/commonService';

declare var $;

@Component({
    selector: 'app-report-plan',
    templateUrl: './report-plan.component.html',
    styleUrls: ['./report-plan.component.scss']
})
export class ReportPlanComponent implements OnInit {

    public data = [];
    public promiseResult: string;
    public readyToDelete: any;

    constructor(
        private http: CoreService,
        private auth: AuthenticationService,
        private loading: LoadingService,
    ) { }

    async ngOnInit() {
        this.loading.setIsLoading$(true);

        if (environment.production) {
            this.data = await this.http.post<Tutorial[]>(`Tutorial`, {
                ticket: this.auth.getTicket(),
            }).toPromise<Tutorial[]>();
        } else {
            this.data = await this.http.get<Tutorial[]>(`Tutorial`).toPromise<Tutorial[]>();
        }

        this.loading.setIsLoading$(false);
    }

    async delete(item) {
        let result: Response;
        if (environment.production) {
            result = await this.http.post<Response>(`TutorialDelete`, {
                ticket: this.auth.getTicket(),
                ...item,
            }).toPromise();
        } else {
            result = await this.http.get<Response>(`TutorialDelete`).toPromise();
        }

        $('#deleteModalCenter').modal('toggle');

        if(result.Success) {
            remove(this.data, item);
        } else {
            this.promiseResult = result.Message;
            $('#promiseResult').modal('toggle');
        }
    }
}
