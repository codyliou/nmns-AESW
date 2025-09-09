import { Component, OnInit } from '@angular/core';
import { CoreService } from '../../common/coreService';
import { environment } from '../../environments/environment';
import { forkJoin } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { groupBy, sortBy, uniq, valuesIn } from 'lodash';
import CONSTANT from './../../common/constant';
import { Router, ActivatedRoute } from '@angular/router';
import { Tutorial } from '../../common/model';
import { AuthenticationService } from '../../common/authenticationService';
import { LoadingService } from '../../common/commonService';

declare var Array;

@Component({
    selector: 'app-learning-outcomes',
    templateUrl: './learning-outcomes.component.html',
    styleUrls: ['./learning-outcomes.component.scss']
})
export class LearningOutcomesComponent implements OnInit {

    public data = [];
    private originalData = [];
    public TUTORIAL_TYPE = valuesIn(CONSTANT.TUTORIAL_TYPE);
    public ServiceTitleList:string[] = [];
    public currentServiceTitle = '';
    public currentTutorialType = this.TUTORIAL_TYPE[0];
    public searchKeyword = '';
    public page = {
        currentPage: 1,
        totalPage: 0,
        totalPageList: [],
    };
    public ITEM_PER_PAGE = 5;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private http: CoreService,
        private auth: AuthenticationService,
        private loading: LoadingService,
    ) { }

    async ngOnInit() {
        this.loading.setIsLoading$(true);

        this.originalData = await this.getTutorialsPromise();
        this.ServiceTitleList = uniq(this.originalData.map(item => item.ServiceTitle));
        this.currentServiceTitle = this.ServiceTitleList && this.ServiceTitleList.length > 0 ? this.ServiceTitleList[0] : '';
        this.filterData();

        this.loading.setIsLoading$(false);
    }

    private async getTutorialsPromise() {
        if (environment.production) {
            return this.http.get<Tutorial[]>(`Tutorial`).toPromise<Tutorial[]>();
        } else {
            return this.http.get<Tutorial[]>(`Tutorial`).toPromise<Tutorial[]>();
        }
    }

    public filterData() {
        this.data = this.originalData.filter(item => {
            return item.ServiceTitle === this.currentServiceTitle &&
                    item.TutorialType === this.currentTutorialType &&
                    (
                        !this.searchKeyword ||
                        item.Title.indexOf(this.searchKeyword) !== -1 ||
                        item.SchoolName.indexOf(this.searchKeyword) !== -1 ||
                        item.Teacher.indexOf(this.searchKeyword) !== -1
                    )
        });
        this.page = this.initPageData(this.data);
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
