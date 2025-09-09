import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import CanvasNest from 'canvas-nest.js';
import { Router, NavigationEnd } from '@angular/router';
import { AuthenticationService } from '../common/authenticationService';
import { anchor } from '../common/pureService';
import { LoadingService } from '../common/commonService';

const canvasNestConfig = {
    color: '255,0,255',
    count: 50,
    zIndex: -2,
};

declare var $, initBackage, ga;

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, AfterViewInit, OnDestroy {

    private cn: any;
    private _isInnerPage = false;
    public isLoading = false;
    onPage = false;

    set isInnerPage(value) {
        document.body.style.backgroundImage = value ? '' : 'none';
        this._isInnerPage = value;
    }

    get isInnerPage() {
        return this._isInnerPage;
    }

    constructor(
        private router: Router,
        private loading: LoadingService,
    ) {
    }

    ngOnInit() {
        this.router.events.subscribe((event) => {
            if (event instanceof NavigationEnd) {
               //  console.log('event:', event.url.startsWith('/word/'))
                this.onPage = event.url.startsWith('/word/');
                // ga
                ga('send', 'pageview');
                const url = decodeURIComponent(event.url);
                if (url.indexOf('/#') >= 0) {
                    setTimeout(() => {
                        anchor(url.replace('/', ''));
                    }, 500);
                }

                $('#navbarResponsive').collapse('hide');
                this.isInnerPage = event.urlAfterRedirects !== '/' && !event.urlAfterRedirects.startsWith('/?');
            }
        });

        this.loading.getIsLoading$().subscribe((isLoading) => {
            console.log('isLoading:', isLoading)
           // this.isLoading = isLoading;
        });
    }

    ngAfterViewInit() {
        this.cn = new CanvasNest(document.getElementById('page-top'), canvasNestConfig);

        initBackage();
    }

    ngOnDestroy() {
        this.cn.destroy();
    }
}
