import { Component, OnInit } from '@angular/core';
import { environment } from '../../environments/environment';
import { CoreService } from '../../common/coreService';
import { AuthenticationService } from '../../common/authenticationService';
import { User } from '../../common/model';
import CONSTANT from './../../common/constant';
import { Router } from '@angular/router';
import { NavigateServce } from '../../common/commonService';

declare var $;

@Component({
    selector: 'app-nav',
    templateUrl: './nav.component.html',
    styleUrls: ['./nav.component.scss']
})
export class NavComponent implements OnInit {

    public user: User;
    public hasIdentity: boolean = false;
    public loginLink = environment.loginLink;
    public smartUrl = environment.smartUrl;
    public USER_TYPE = CONSTANT.USER_TYPE;

    constructor(
        private http: CoreService,
        private router: Router,
        private auth: AuthenticationService,
        private navigate: NavigateServce,
    ) { }

    ngOnInit() {
        this.auth.initialize();
        
        this.auth.getUser$().subscribe((user) => {
            this.user = user;
            this.hasIdentity = this.user ? !!this.user.Identity : false;

            if(!this.hasIdentity) {
                $('#identityModalCenter').modal('toggle');
            }
        });
    }

    goMemberPage() {
        if(this.user.Identity === this.USER_TYPE.TEACHER) {
            this.router.navigate(['/teacher']);
        } else if(this.user.Identity === this.USER_TYPE.STUDENT) {
            this.router.navigate(['/student']);
        } else {
            $('#identityModalCenter').modal('toggle');
        }
    }

    async userIdentity(isTeacher: boolean) {
        this.user = await this.auth.userIdentity(isTeacher);

        if(this.user) {
            $('#exampleModalCenter').modal('toggle');
            $('#navbarResponsive').collapse('hide');
            this.hasIdentity = true;
            $('#identityModalCenter').modal('toggle');
            this.goMemberPage();
        }
    }

    logout() {
        this.auth.logout();
        this.user = null;
        this.hasIdentity = false;
        this.router.navigate(['/']);
        location.href = environment.logoutLink;
    }

    public navigateToReservation() {
        this.navigate.navigateToReservation();
    }

}
