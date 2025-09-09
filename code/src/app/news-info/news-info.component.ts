import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { CoreService } from '../../common/coreService';
import { switchMap } from 'rxjs/operators';
import { News } from '../../common/model';
import { LoadingService } from '../../common/commonService';

declare var $;

@Component({
  selector: 'app-news-info',
  templateUrl: './news-info.component.html',
  styleUrls: ['./news-info.component.scss']
})
export class NewsInfoComponent implements OnInit {

    public data: News;
    public currentUrlPath = document.URL;

    constructor(
        private route: ActivatedRoute,
        private http: CoreService,
        private chRef: ChangeDetectorRef,
        private loading: LoadingService,
    ) { }

    ngOnInit() {
        this.loading.setIsLoading$(true);

        this.route.paramMap.pipe(
            switchMap((params: ParamMap) => this.http.post(`News`, {
                NewsId: params.get('id'),
            }))
        ).subscribe(result => {
            this.data = result[0];
            this.chRef.detectChanges();
            this.initSlick();

            this.loading.setIsLoading$(false);
        });
    }

    private initSlick() {
        $('.one-time').slick({
            dots: true,
            infinite: true,
            speed: 300,
            slidesToShow: 1,
            adaptiveHeight: true,
            arrows: false
        });
    }

}
