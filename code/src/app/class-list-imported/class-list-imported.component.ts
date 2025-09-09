import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { switchMap } from 'rxjs/operators';
import { AuthenticationService } from '../../common/authenticationService';
import { CoreService } from '../../common/coreService';

@Component({
    selector: 'app-class-list-imported',
    templateUrl: './class-list-imported.component.html',
    styleUrls: ['./class-list-imported.component.scss']
})
export class ClassListImportedComponent implements OnInit {

    data: any[];

    constructor(
        private route: ActivatedRoute,
        private http: CoreService,
        private auth: AuthenticationService,
    ) { }

    ngOnInit() {
        this.route.paramMap.pipe(
            switchMap((params: ParamMap) => this.http.post(`SchoolClassStudentImportList`, {
                SchoolCount: params.get('schoolCount'),
                ticket: this.auth.getTicket(),
            }))
        ).subscribe(result => {
            this.data = (result as any).items;
            this.data = this.data.map(item => {
                item.isSuccess = item.resultMessage.indexOf('新建帳號') > -1;
                return item;
            });
        });
    }

}
