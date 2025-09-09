import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CoreService } from '../../common/coreService';
import { chunk } from 'lodash';
import { LoadingService, NavigateServce } from '../../common/commonService';

declare var $;

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {

  public data: any = {
  };
  public video;

  private newsIntroductionLimit = 50;

  donutChartData = [
    {
      label: '學校師生行動悠遊學習',
      value: 0,
      color: '#23daa5',
    },
    {
      label: '兒童趣味悠遊學習',
      value: 0,
      color: '#ffc107',
    },
    {
      label: '探索科博尋寶趣(單人解謎)',
      value: 0,
      color: '#fa7889',
    },
    {
      label: '探索科博尋寶趣(協力解謎)',
      value: 0,
      color: '#b6e14f',
    },
  ];

  constructor(
    private http: CoreService,
    private chRef: ChangeDetectorRef,
    private loading: LoadingService,
    private navigate: NavigateServce,
  ) {
  }

  async ngOnInit() {
    // 加入IE瀏覽器警告訊息
    const match = navigator.userAgent.search(/(?:Edge|MSIE|Trident\/.*; rv:)/);
    if (match !== -1) {
      alert('怹所使用的瀏覽器無法最佳化瀏覽，本網站僅限Chrome/Firefox/Safari/瀏覽器來開啟');
    }

    this.loading.setIsLoading$(true);

    this.data = await this.http.get('Index').toPromise();

    if (this.data && this.data.Video && this.data.Video.length > 0) {
      let index = Math.floor((Math.random() * this.data.Video.length));
      this.video = this.data.Video[index];
    }

    // 計算圓餅圖資料
    if (this.data.Statistics[0]) {
      this.donutChartData = this.donutChartData.map(item => {
        const service = this.data.Statistics[0].Service.find(s => s.ServiceName === item.label);
        item.value = service ? +service.ServiceCount : 0;
        return item;
      });
    }


    this.data.Banner = this.data.Banner.filter((item) => {
      return item.ServiceInfo.indexOf('師生跨服務整合入口網') >= 0;
    });


    this.data.LearningLink = chunk(this.data.LearningLink, 2);
    this.chRef.detectChanges();
    this.initializeSlick();
    this.initializeRWD();

    this.loading.setIsLoading$(false);
  }

  private initializeSlick() {
    $('.single-item').slick({
      autoplay: true,
      autoplaySpeed: 3000,
      dots: true,
      arrows: false
    });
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

  public getIconColorByRank(rank: number) {
    return {
      1: { 'fa-trophy': true, 'text-golden': true, },
      2: { 'fa-trophy': true, 'text-silver': true, },
      3: { 'fa-trophy': true, 'text-warning': true, },
      4: { 'fa-certificate': true, 'text-danger': true, },
      5: { 'fa-certificate': true, 'text-danger': true, },
    }[rank] || {};
  }

  public navigateToReservation() {
    this.navigate.navigateToReservation();
  }
  deleteStringNumber(str: string): string {
    return str.replace(/\d+/ig, "")
  }
}
