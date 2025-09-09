import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { CoreService } from '../../common/coreService';
import { environment } from '../../environments/environment';
import CONSTANT from './../../common/constant';
import { AuthenticationService } from '../../common/authenticationService';
import { LoadingService } from '../../common/commonService';
import { groupBy } from 'lodash';
import { SelectedAutocompleteItem, CreateNewAutocompleteGroup, NgAutoCompleteComponent } from 'ng-auto-complete';
import { HttpClient } from '@angular/common/http';

declare var $;

@Component({
    selector: 'app-class-info',
    templateUrl: './class-info.component.html',
    styleUrls: ['./class-info.component.scss']
})
export class ClassInfoComponent implements OnInit {
    @ViewChild(NgAutoCompleteComponent) public completer: NgAutoCompleteComponent;

    schoolGroup = [];

    public data: any = {};
    public promiseResult = '';
    public area = CONSTANT.AREA;
    public existSchool = [];
    private originalSchoolName = '';
    private isCreate = true;
    SchoolType = '國民小學';
    schoolList = {};

    public get isSchoolRepeat() {
        if (!this.data.SchoolName) return false;

        let schoolName = this.data.SchoolName.trim();
        return this.originalSchoolName !== schoolName && this.existSchool.indexOf(schoolName) > -1;
    }

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private http: CoreService,
        private auth: AuthenticationService,
        private loading: LoadingService,
        private httpClient: HttpClient,
    ) { }

    ngOnInit() {
        this.loading.setIsLoading$(true);

        this.route.paramMap.subscribe((params: ParamMap) => {
            if (params.get('id')) {
                this.isCreate = false;
                this.getStudentById(params.get('id'));
            }
            this.getExistSchool();
        });

        this.getSchoolList();
    }

    setSchoolGroup() {
        if (this.data.SchoolCity && this.SchoolType) {
            this.schoolGroup = [
                CreateNewAutocompleteGroup(
                    '選擇學校',
                    'completer',
                    this.schoolList[this.data.SchoolCity][this.SchoolType].map((school) => {
                        return {
                            title: `${school.SchoolName}(${school.CodeKey})`,
                            id: school.SchoolName + school.CodeKey
                        };
                    }),
                    { titleKey: 'title', childrenKey: null }, '', true, 0,  // '', true, 0,  中文檢索才有辦法檢索
                ),
            ];
        }
    }

    selecteSchool(school: SelectedAutocompleteItem) {
        this.data.SchoolName = school.item.id;
    }

    private getSchoolList() {
        this.httpClient
            .get(`${environment.elasticSearchUrl}shools/doc/shool20190315`).subscribe((data: any) => {
                this.schoolList = groupBy(data._source.data.map(school => {
                    return {
                        Area: school.Area.replace(/\[.+\]/, ''),
                        SchoolName: school.SchoolName,
                        CodeKey: school.CodeKey,
                        Publics: school.Publics,
                        SchoolType: school.SchoolType,
                    }
                }), 'Area');

                Object.keys(this.schoolList).forEach(key => {
                    this.schoolList[key] = groupBy(this.schoolList[key], 'SchoolType');
                });
            });
    }

    private getStudentById(id) {
        this.http.post(`SchoolClass`, {
            ticket: this.auth.getTicket(),
        }).subscribe((result: any[]) => {
            const data = result.filter((item) => { return item.SchoolClassId === id });
            this.data = data ? data[0] : {};
            this.originalSchoolName = this.data.SchoolName;

            this.setSchoolGroup();
        }, () => { }, () => {
            this.loading.setIsLoading$(false);
        });
    }

    private getExistSchool() {
        if (environment.production) {
            this.http.get(`SchoolName`).subscribe(result => {
                this.existSchool = result as string[];
            }, () => { }, () => {
                this.loading.setIsLoading$(false);
            });
        } else {
            this.http.get(`SchoolNameArray`).subscribe(result => {
                this.existSchool = result as string[];
            }, () => { }, () => {
                this.loading.setIsLoading$(false);
            });
        }
    }

    public async ConfirmSchoolClass() {
        // if(this.isSchoolRepeat) return;

        if (!this.data.SchoolCity) return;

        let request = {
            ticket: this.auth.getTicket(),
            SchoolDistrict: '',
            ...this.data,
        };

        if (environment.production) {
            let result: any = await this.http.post(this.isCreate ? `SchoolClassAdd` : `SchoolClassEdit`, request).toPromise();
            if (result.Success) {
                this.router.navigate(['/class-list']);
            } else {
                this.promiseResult = result.Message;
                $('#promiseResult').modal('toggle');
            }
        } else {
            console.log(request);
            this.router.navigate(['/class-list']);
        }
    }

}
