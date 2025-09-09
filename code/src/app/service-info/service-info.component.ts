import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { CoreService } from '../../common/coreService';
import { switchMap } from 'rxjs/operators';
import { LoadingService } from '../../common/commonService';

declare var $;

@Component({
  selector: 'app-service-info',
  templateUrl: './service-info.component.html',
  styleUrls: ['./service-info.component.scss']
})
export class ServiceInfoComponent implements OnInit {

    public data:any = {};
    private _currentTag = 'video';

    public set currentTag(value) {
        this._currentTag = value;

        if(value === 'album') {
            this.chRef.detectChanges();
            this.initSlick();
        }
    }

    public get currentTag() {
        return this._currentTag;
    }

    constructor(
        private route: ActivatedRoute,
        private http: CoreService,
        private chRef: ChangeDetectorRef,
        private loading: LoadingService,
    ) { }

    ngOnInit() {
        this.loading.setIsLoading$(true);

        this.route.paramMap.pipe(
            switchMap((params: ParamMap) => this.http.post(`Service`, {
                ServiceId: params.get('id')
            }))
        ).subscribe(result => {
            this.data = result[0];
            this.chRef.detectChanges();
            this.initializeRWD();

            this.loading.setIsLoading$(false);
        });
    }

    private initSlick() {
        setTimeout(() => {
            $('.single-item').slick({
                dots: true,
                infinite: true,
                speed: 300,
                slidesToShow: 1,
                adaptiveHeight: true,
                arrows: false
            });
        }, 250);
    }

    private initializeRWD() {
        $('.responsive').slick({
            dots: true,
            infinite: false,
            speed: 300,
            slidesToShow: 3,
            slidesToScroll: 3,
            responsive: [
            {
                breakpoint: 991,
                settings: {
                    slidesToShow: 2,
                    slidesToScroll: 2
                }
            },
            {
                breakpoint: 767,
                settings: {
                    slidesToShow: 2,
                    slidesToScroll: 2,
                    arrows: false
                }
            },
            {
                breakpoint: 575,
                settings: {
                    slidesToShow: 1,
                    slidesToScroll: 1,
                    arrows: false
                }
            }
            ]
        });
    }
}
