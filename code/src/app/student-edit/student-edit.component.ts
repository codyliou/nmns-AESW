import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CoreService } from '../../common/coreService';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { switchMap } from 'rxjs/operators';
import { remove } from 'lodash';

import { environment } from '../../environments/environment';
import { SchoolClass } from '../../common/model';
import { AuthenticationService } from '../../common/authenticationService';
import { LoadingService } from '../../common/commonService';

declare var $;

@Component({
    selector: 'app-student-edit',
    templateUrl: './student-edit.component.html',
    styleUrls: ['./student-edit.component.scss']
})
export class StudentEditComponent implements OnInit {

    public data: SchoolClass;
    public promiseResult = '';

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private http: CoreService,
        private auth: AuthenticationService,
        private loading: LoadingService,
    ) { }

    ngOnInit() {
        this.loading.setIsLoading$(true);

        this.route.paramMap.pipe(
            switchMap((params: ParamMap) => this.getSchoolClassGroupPromise(params.get('id')))
        ).subscribe((schoolClassGroup: SchoolClass[]) => {
            this.data = (schoolClassGroup && schoolClassGroup.length > 0) ? schoolClassGroup[0] : {} as SchoolClass;
            this.loading.setIsLoading$(false);
        });
    }

    private getSchoolClassGroupPromise(schoolClassId) {
        if (environment.production) {
            return this.http.post(`SchoolClassGroup`, {
                ticket: this.auth.getTicket(),
                SchoolClassId: schoolClassId
            }).toPromise();
        } else {
            return this.http.get(`SchoolClassGroup`).toPromise();
        }
    }

    public async outOfClass(student) {
        let result;

        if (environment.production) {
            result = await this.http.post(`SchoolClassStudentDelete`, {
                ticket: this.auth.getTicket(),
                SchoolClassId: this.data.SchoolClassId,
                sysid: student.sysid,
            }).toPromise();
        } else {
            result = await this.http.get(`SchoolClassGroupStudentLeave`).toPromise();
        }

        if(result.Success) {
            remove(this.data.Studentgroup, student);
        } else {
            this.promiseResult = result.Message;
            $('#promiseResult').modal('toggle');
        }
    }

}
