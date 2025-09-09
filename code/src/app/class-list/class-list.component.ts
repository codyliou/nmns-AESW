import { Component, OnInit } from '@angular/core';
import { CoreService } from '../../common/coreService';
import { environment } from '../../environments/environment';
import { remove } from 'lodash';
import { AuthenticationService } from '../../common/authenticationService';
import { LoadingService } from '../../common/commonService';

declare var Array, $;

@Component({
    selector: 'app-class-list',
    templateUrl: './class-list.component.html',
    styleUrls: ['./class-list.component.scss']
})
export class ClassListComponent implements OnInit {

    public data: any;
    private redayToCancelSchool;
    public page = {
        currentPage: 1,
        totalPage: 0,
        totalPageList: [],
    };
    public ITEM_PER_PAGE = 5;
    public promiseResult = '';
    public qrcode = '';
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
            this.data = await this.http.post('SchoolClass', {
                ticket: this.auth.getTicket(),
            }).toPromise();
        } else {
          this.data = await this.http.post('SchoolClass', {
            ticket: this.auth.getTicket(),
        }).toPromise();
        }
        this.page = this.initPageData(this.data);

        this.loading.setIsLoading$(false);
    }

    private initPageData(list: any[]):any {
        const totalPage = Math.ceil(list.length / this.ITEM_PER_PAGE);
        return {
            currentPage: 1,
            totalPageList: Array(totalPage).fill().map((x,i)=>i+1),
            totalPage: totalPage,
        };
    }

    public previousPage() {
        if(this.page.currentPage > 1) {
            this.page.currentPage--;
        }
    }

    public nextPage() {
        if(this.page.currentPage < this.page.totalPage) {
            this.page.currentPage++;
        }
    }

    public goPersonalInfoPage() {
        window.open(`${ document.baseURI }personal-info`, '_blank');
    }

    public deleteSchoolClassConfirm(item) {
        this.redayToCancelSchool = item;
        $('#cancelModalCenter').modal('toggle');
    }

    public async deleteSchoolClass() {
        if (environment.production) {
            let result: any = await this.http.post('SchoolClassDelete', {
                ticket: this.auth.getTicket(),
                SchoolClassId: this.redayToCancelSchool.SchoolClassId,
            }).toPromise();

            if(result.Success) {
                remove(this.data, this.redayToCancelSchool);
                $('#cancelModalCenter').modal('toggle');
            } else {
                this.promiseResult = result.Message;
                $('#promiseResult').modal('toggle');
            }
        } else {
            remove(this.data, this.redayToCancelSchool);
            this.promiseResult = '刪除成功';
            $('#promiseResult').modal('toggle');
        }
    }
}
