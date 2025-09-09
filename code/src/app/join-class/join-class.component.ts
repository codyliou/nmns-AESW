import { Component, OnInit } from '@angular/core';
import { CoreService } from '../../common/coreService';
import { environment } from '../../environments/environment';
import { Response } from '../../common/model';
import { AuthenticationService } from '../../common/authenticationService';
import { LoadingService } from '../../common/commonService';

declare var $;

@Component({
    selector: 'app-join-class',
    templateUrl: './join-class.component.html',
    styleUrls: ['./join-class.component.scss']
})
export class JoinClassComponent implements OnInit {

    public data: any;
    public searchResult: any = {};
    public joinResult: Response;
    public readyToDelete: any;
    public baseUrl = `${ document.baseURI }add-class/`;
    public ticket = '';

    constructor(
        private http: CoreService,
        private auth: AuthenticationService,
        private loading: LoadingService,
    ) { }

    async ngOnInit() {
        this.loading.setIsLoading$(true);

        this.ticket = this.auth.getTicket();

        if(environment.production) {
            this.data = await this.http.post('SchoolClassStudent', {
                ticket: this.auth.getTicket(),
            }).toPromise();
        } else {
            this.data = await this.http.get('SchoolClass').toPromise();
        }

        this.loading.setIsLoading$(false);
    }

    async search(keyword?) {
        if(keyword) {
            if(environment.production) {
                this.searchResult = await this.http.post('SchoolClassSearch', {
                    ticket: this.auth.getTicket(),
                    SchoolCount: keyword
                }).toPromise();
            } else {
                this.searchResult = await this.http.get('SchoolClassSearch').toPromise();
            }

            if((this.searchResult as any).SchoolCount) {
                $('#classModalCenter').modal('toggle');
            } else {
                $('#searchError').modal('toggle');
            }
        }
    }

    public goPersonalInfoPage() {
        window.open(`${ document.baseURI }personal-info`, '_blank');
    }

    async join(schoolCount) {
        if(environment.production) {
            this.joinResult = await this.http.post<Response>('SchoolClassStudentAdd', {
                ticket: this.auth.getTicket(),
                SchoolCount: schoolCount
            }).toPromise();
        } else {
            this.joinResult = await this.http.get<Response>('SchoolClassStudentAdd').toPromise();
        }

        $('#successModalCenter').modal('toggle');
    }

    reload() {
        this.ngOnInit();
    }

}
