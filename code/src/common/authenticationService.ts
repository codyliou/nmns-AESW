import { Injectable } from '@angular/core';
import { environment } from './../environments/environment';
import { User, Response } from './model';
import { CoreService } from './coreService';
import { queryString } from './pureService';
import constant from './constant';
import { BehaviorSubject, Subject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { filter } from 'rxjs/operators';

export function authenticationServiceCreator(http: CoreService, httpClient, HttpClient) {
    return new AuthenticationService(http, httpClient);
}

@Injectable()
export class AuthenticationService {
    
    private _user: User;
    private _user$ = new BehaviorSubject<User>(null);

    constructor(
        private http: CoreService,
        private httpClient: HttpClient,
    ) {}

    public async initialize() {
        let ticket = queryString('ticket');
        if(ticket) {
            localStorage.setItem('ticket', ticket);
        } else {
            ticket = localStorage.getItem('ticket');
        }

        if(!ticket) return;

        try {
            this._user = await this.http.post<User>('User', {
                ticket: ticket,
            }).toPromise();
            this._user$.next(this._user);
        } catch(e) {
            const options = {
                withCredentials: true
            };
            const account: any = await this.httpClient.get(environment.authenticationUrl, options).toPromise();
            if(account.username) {
                location.href = environment.loginLink;
            }
        }
    }

    public async userIdentity(isTeacher: boolean) {
        let response: Response;
        if (environment.production) {
            response = await this.http.post<Response>('UserIdentity', {
                ticket: localStorage.getItem('ticket'),
                Identity: isTeacher ? 'Teacher' : 'Student',
            }).toPromise();
        } else {
            response = await this.http.get<Response>('UserIdentity').toPromise();
        }

        if(response.Success) {
            this._user.Identity = isTeacher ? constant.USER_TYPE.TEACHER : constant.USER_TYPE.STUDENT;
            return this._user;
        } else {
            return null;
        }
    }

    public getTicket() {
        const ticket = localStorage.getItem('ticket');
        return ticket ? ticket : null;
    }

    public getUser() {
        return this._user;
    }

    public getUser$() {
        return this._user$.pipe(filter(u => !!u));
    }

    public logout() {
        localStorage.setItem('ticket', null);
        this._user = null;
    }
    
}