import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { CoreService } from '../../common/coreService';
import { LoadingService } from '../../common/commonService';
import { switchMap } from 'rxjs/operators';
import { AuthenticationService } from '../../common/authenticationService';

declare var $;

@Component({
    selector: 'app-add-class',
    templateUrl: './add-class.component.html',
    styleUrls: ['./add-class.component.scss']
})
export class AddClassComponent implements OnInit {

    public data:any = {};
    public baseUrl = `${ document.baseURI }add-class/`;
    public qrcode = '';
    public isConfirm = false;

    constructor(
        private route: ActivatedRoute,
        private http: CoreService,
        private loading: LoadingService,
        private router: Router,
        private auth: AuthenticationService,
    ) { }

    ngOnInit() {
        setTimeout(() => {
            if(this.auth.getTicket()) this.readyToJoinClass();
            else this.backToHome();
        }, 1500);
    }

    goPersonalInfoPage() {
        window.open(`${ document.baseURI }personal-info`, '_blank');
    }

    join() {
        if(!this.isConfirm) return;

        this.loading.setIsLoading$(true);

        this.http.post(`SchoolClassStudentAdd`, {
            "ticket": this.auth.getTicket(),
            "SchoolCount": this.qrcode,
        }).subscribe(result => {
            this.data = result;
            $('#qrcodeModalCenter').modal('toggle');
            $('#promiseResult').modal('toggle');
            this.loading.setIsLoading$(false);
        }, () => {
            $('#promiseResult').modal('toggle');
            this.loading.setIsLoading$(false);
        });
    }

    backToHome() {
        $('#noLogin').modal('toggle');
        setTimeout(() => {
            location.href = document.baseURI;
        }, 3000);
    }

    readyToJoinClass() {
        this.route.paramMap.subscribe(params => {
            this.qrcode = params.get('schoolCount');
            $('#qrcodeModalCenter').modal('toggle');
        });

        $('#qrcodeModalCenter').on('hidden.bs.modal', function () {
            setTimeout(() => {
                location.href = document.baseURI;
            }, 3000);
        });
    }

}
