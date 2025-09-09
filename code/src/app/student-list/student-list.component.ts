import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CoreService } from '../../common/coreService';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { switchMap } from 'rxjs/operators';
import { groupBy, remove } from 'lodash';

import { environment } from '../../environments/environment';
import { SchoolClass } from '../../common/model';
import { AuthenticationService } from '../../common/authenticationService';
import { LoadingService } from '../../common/commonService';

declare var $;

@Component({
    selector: 'app-student-list',
    templateUrl: './student-list.component.html',
    styleUrls: ['./student-list.component.scss']
})
export class StudentListComponent implements OnInit {

    public data: SchoolClass;
    private promiseResult = '';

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
        ).subscribe((schoolClassGroup: SchoolClass) => {
            this.data = schoolClassGroup;

            this.loading.setIsLoading$(false);
        });
    }

    private getSchoolClassGroupPromise(schoolClassId) {
        if (environment.production) {
            return this.http.post(`SchoolClassScheduleGroupClass`, {
                ticket: this.auth.getTicket(),
                SchoolClassId: schoolClassId
            }).toPromise();
        } else {
            return this.http.get(`SchoolClassGroup`).toPromise();
        }
    }

    private async outOfClass(student) {
        let result;

        if (environment.production) {
            result = await this.http.post(`SchoolClassGroupDelete`, {
                ticket: this.auth.getTicket(),
                SchoolClassId: this.data.SchoolClassId,
                sysid: student.sysid,
            }).toPromise();
        } else {
            result = await this.http.get(`SchoolClassGroupStudentLeave`).toPromise();
        }

        if(result.Success) {
            remove(this.data.StudentGroup, student);
        } else {
            this.promiseResult = result.Message;
            $('#promiseResult').modal('toggle');
        }
    }

}
