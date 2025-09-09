import { Component, OnInit } from '@angular/core';
import { CoreService } from '../../common/coreService';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { switchMap } from 'rxjs/operators';

import { environment } from '../../environments/environment';
import { SchoolClass } from '../../common/model';
import { AuthenticationService } from '../../common/authenticationService';
import { LoadingService } from '../../common/commonService';

@Component({
    selector: 'app-student-qrcode',
    templateUrl: './student-qrcode.component.html',
    styleUrls: ['./student-qrcode.component.scss']
})
export class StudentQrcodeComponent implements OnInit {

    public data: SchoolClass;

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

}
