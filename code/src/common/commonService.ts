import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { AuthenticationService } from './authenticationService';
import CONSTANT from './../common/constant';
import { Router } from '@angular/router';

declare var $;

export function loadingServiceCreator() {
    return new LoadingService();
}

export function navigateServiceCreator(
    auth: AuthenticationService,
    router: Router,
) {
    return new NavigateServce(auth, router);
}

@Injectable()
export class LoadingService {

    private _isLoading$ = new Subject<boolean>();
    
    constructor() {}

    public setIsLoading$(value: boolean) {
        this._isLoading$.next(value);
    }

    public getIsLoading$() {
        return this._isLoading$;
    }
}

@Injectable()
export class NavigateServce {

    constructor(
        private auth: AuthenticationService,
        private router: Router,
    ) {}

    public navigateToReservation(id?) {

        this.router.navigate(['/calendar']);

        // fix by http://project.brightideas.com.tw:8000/issues/2600
        // let user = this.auth.getUser();

        // if(!user) {
        //     $('#loginModalCenter').modal('toggle');
        // } else if(!user.Identity) {
        //     $('#identityModalCenter').modal('toggle');
        // } else if(user.Identity === CONSTANT.USER_TYPE.TEACHER) {
        //     this.router.navigate(['/reservation']);
        // } else if(user.Identity === CONSTANT.USER_TYPE.STUDENT) {
        //     $('#studentNotAllowModalCenter').modal('toggle');
        // } 
    }
}