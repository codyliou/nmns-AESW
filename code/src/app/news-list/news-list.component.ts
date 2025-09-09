import { Component, OnInit } from '@angular/core';
import { CoreService } from '../../common/coreService';
import { LoadingService } from '../../common/commonService';

declare var Array;

@Component({
    selector: 'app-news-list',
    templateUrl: './news-list.component.html',
    styleUrls: ['./news-list.component.scss']
})
export class NewsListComponent implements OnInit {

    public data: any;
    public page = {
        currentPage: 1,
        totalPage: 0,
        totalPageList: [],
    };
    public ITEM_PER_PAGE = 5;

    constructor(
        private http: CoreService,
        private loading: LoadingService,
    ) { }

    async ngOnInit() {
        this.loading.setIsLoading$(true);

        this.data = await this.http.get('News').toPromise();
        this.data = this.data.filter((item) => {
            return item.ServiceInfo.indexOf('師生跨服務整合入口網') >= 0;
        });

        this.page = this.initPageData(this.data);

        this.loading.setIsLoading$(false);
    }

    private initPageData(list: any[]):any {
        const totalPage = Math.ceil(list.length / this.ITEM_PER_PAGE);
        return {
            currentPage: 1,
            totalPageList: Array(totalPage).fill().map((x,i)=>i+1),
            totalPage: totalPage,
        };
    }

    public previousPage() {
        if(this.page.currentPage > 1) {
            this.page.currentPage--;
        }
    }

    public nextPage() {
        if(this.page.currentPage < this.page.totalPage) {
            this.page.currentPage++;
        }
    }

}
