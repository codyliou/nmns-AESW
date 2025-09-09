import { Component, OnInit } from '@angular/core';
import { environment } from '../../environments/environment';
import { User } from '../../common/model';
import { AuthenticationService } from '../../common/authenticationService';
import { NavigateServce } from '../../common/commonService';

@Component({
    selector: 'app-footer',
    templateUrl: './footer.component.html',
    styleUrls: ['./footer.component.scss']
})
export class FooterComponent implements OnInit {

    public facebookLink = environment.facebookLink;
    public smartUrl = environment.smartUrl;
    public user: User;

    constructor(
        private auth: AuthenticationService,
        private navigate: NavigateServce,
    ) { }

    ngOnInit() {
        this.auth.getUser$().subscribe((user) => {
            this.user = user;
        });
    }

    public navigateToReservation() {
        this.navigate.navigateToReservation();
    }

}
