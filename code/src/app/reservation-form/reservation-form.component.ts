import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CoreService } from '../../common/coreService';
import { environment } from '../../environments/environment';
import CONSTANT from './../../common/constant';
import { AuthenticationService } from '../../common/authenticationService';
import { LoadingService } from '../../common/commonService';
import { HttpClient } from '@angular/common/http';
import { groupBy } from 'lodash';
import { CreateNewAutocompleteGroup, SelectedAutocompleteItem, NgAutoCompleteComponent } from "ng-auto-complete";

declare var $;

@Component({
    selector: 'app-reservation-form',
    templateUrl: './reservation-form.component.html',
    styleUrls: ['./reservation-form.component.scss']
})
export class ReservationFormComponent implements OnInit {
    @ViewChild(NgAutoCompleteComponent) public completer: NgAutoCompleteComponent;

    schoolGroup = [];

    currentScheduleId;
    currentServiceId;
    calendarScheduleId;
    data;
    user;
    agree = false;
    schoolClass;
    currentSchoolClass: any = {};
    public area = CONSTANT.AREA;
    failMessage = '';
    limitDeviceCount = '';
    schoolList = {};
    Publics = '私立';
    submitted = false;
    isBlackList = false;
    isReady = false;
    blackListInfo = {} as any;
    SchoolType = '國民小學';

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private http: CoreService,
        private auth: AuthenticationService,
        private loading: LoadingService,
        private httpClient: HttpClient,
    ) { }

    ngOnInit() {
        const user = this.auth.getUser();

        if (user) {
            this.initData(user);
        } else {
            this.auth.getUser$().subscribe((user) => {
                this.initData(user);
            });
        }
    }

    private initData(user) {
        if (user.UserType !== 'TEACHER') {
            $('#shouldBeTeacherModal').modal('toggle');
            setTimeout(() => {
                $('#shouldBeTeacherModal').modal('hide');
                location.href = document.baseURI;
            }, 3000);
            return;
        }

        this.isBlackList = user ? user.BlackList : false;

        if (this.isBlackList) {
            this.loadBlackListInfo();
        } else {
            this.route.paramMap.subscribe(params => {
                this.currentScheduleId = params.get('scheduleId');
                this.currentServiceId = params.get('serviceId');
                this.calendarScheduleId = params.get('calendarScheduleId');
                this.getData(params.get('scheduleId'));
            });
            this.user = this.auth.getUser();
            this.getSchoolList();
        }
    }

    private loadBlackListInfo() {
        this.http.post('BlackList', {
            "ticket": this.auth.getTicket()
        }).subscribe((blackListInfo: any) => {
            this.blackListInfo = blackListInfo;
            this.isReady = true;
        });
    }

    private getData(id) {
        this.loading.setIsLoading$(true);

        this.http.post('ScheduleOrder', {
            ScheduleId: id,
            ticket: this.auth.getTicket(),
        }).subscribe((result) => {
            this.data = result[0];
            this.schoolClass = this.data.SchoolClass;
            this.limitDeviceCount = this.data.DeviceCount;
            this.data.DeviceCount = '';
            this.data.Participants = 1;

            if (this.data.Status === '不可預約') {
                alert('該場次不可預約');
                this.router.navigate(['/calendar']);
            }
        }, () => { }, () => {
            this.loading.setIsLoading$(false);
        });
    }

    setCurrentSchoolClass(schoolClassId) {
        if (schoolClassId === 'CREATE') {
            this.currentSchoolClass.SchoolCity = undefined;
            let user = this.auth.getUser();
            this.currentSchoolClass.TeacherTel = user.mobilePhone;
            this.currentSchoolClass.TeacherEmail = user.email;
            return;
        }

        if (!schoolClassId || schoolClassId === 'undefined') return;

        let temp = this.schoolClass.filter(item => {
            return item.SchoolClassId === schoolClassId;
        })[0];

        this.currentSchoolClass.SchoolCity = temp.SchoolCity;
        this.currentSchoolClass.SchoolClassName = temp.SchoolClassName;
        this.currentSchoolClass.SchoolDistrict = temp.SchoolDistrict;
        this.currentSchoolClass.SchoolName = temp.SchoolName;
        this.currentSchoolClass.TeacherTel = temp.TeacherTel;
        this.currentSchoolClass.TeacherEmail = temp.TeacherEmail;
        this.currentSchoolClass.TeacherCount = temp.TeacherCount;
        this.currentSchoolClass.StudentCount = temp.StudentCount;
        this.currentSchoolClass.Grade = temp.Grade;
    }

    private getSchoolClass(): any {
        this.http.post('SchoolClass', {
            ticket: this.auth.getTicket(),
        }).subscribe(item => {
            this.schoolClass = item;
        });
    }

    private async createSchoolClass() {
        return await this.http.post(`SchoolClassAdd`, {
            ticket: this.auth.getTicket(),
            SchoolCity: this.currentSchoolClass.SchoolCity,
            SchoolDistrict: '',
            SchoolName: this.currentSchoolClass.SchoolName,
            SchoolClassName: this.currentSchoolClass.SchoolClassName,
            Grade: this.currentSchoolClass.Grade || '',
            TeacherTel: this.currentSchoolClass.TeacherTel,
            TeacherEmail: this.currentSchoolClass.TeacherEmail,
            TeacherCount: this.currentSchoolClass.TeacherCount,
        }).toPromise();
    }

    // 2020/02/10 增加班級修改
    private async EditSchoolClass() {
        return await this.http.post(`SchoolClassEdit`, {
            ticket: this.auth.getTicket(),
            SchoolClassId: this.currentSchoolClass.SchoolClassId,
            SchoolCity: this.currentSchoolClass.SchoolCity,
            SchoolDistrict: '',
            SchoolName: this.currentSchoolClass.SchoolName,
            SchoolClassName: this.currentSchoolClass.SchoolClassName,
            Grade: this.currentSchoolClass.Grade || '',
            TeacherTel: this.currentSchoolClass.TeacherTel,
            TeacherEmail: this.currentSchoolClass.TeacherEmail,
            TeacherCount: this.currentSchoolClass.TeacherCount,
        }).toPromise();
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

                this.isReady = true;
            });
    }

    setSchoolGroup() {
        if (this.currentSchoolClass && this.currentSchoolClass.SchoolCity && this.SchoolType) {
            this.schoolGroup = [
                CreateNewAutocompleteGroup(
                    '選擇學校',
                    'completer',
                    this.schoolList[this.currentSchoolClass.SchoolCity][this.SchoolType].map((school) => {
                        return {
                            title: `${school.SchoolName}(${school.CodeKey})`,
                            id: school.SchoolName + school.CodeKey
                        };
                    }),
                    { titleKey: 'title', childrenKey: null }, '', true, 0 // '', true, 0,  中文檢索才有辦法檢索
                ),
            ];
        }
    }

    selecteSchool(school: SelectedAutocompleteItem) {
        this.currentSchoolClass.SchoolName = school.item.id;
    }

    async submit() {
        this.submitted = true;

        if (
            !this.agree ||
            !this.currentSchoolClass.TeacherCount ||
            !this.currentSchoolClass.TeacherTel ||
            !this.currentSchoolClass.SchoolClassName
        ) {
            return;
        }

        if (
            this.currentSchoolClass.SchoolClassId === 'CREATE' &&
            (!this.currentSchoolClass.SchoolCity || !this.SchoolType)
        ) {
            return;
        }

        if (this.data.DeviceCount > this.limitDeviceCount || this.data.DeviceCount === '') {
            alert('請填入預約載具數量!'); return;
        }

        if (this.data.Participants < 1) {
            alert('付費人數最少1人!'); return;
        }

        let request;
        let newSchoolClass;
        if (this.currentSchoolClass.SchoolClassId === 'CREATE') {
            newSchoolClass = await this.createSchoolClass();
            request = {
                ticket: this.auth.getTicket(),
                ScheduleId: this.data.ScheduleId,
                DeviceCount: this.data.DeviceCount,
                SchoolClassId: newSchoolClass.Message,
                StudentCount: 0,
                Note: this.data.Note || '',
                EmergencyContact: this.user.name,
                EmergencyPhone: this.user.mobilePhone,
                Participants: this.data.Participants,
            };
        } else {
            await this.EditSchoolClass(),
                request = {
                    ticket: this.auth.getTicket(),
                    ScheduleId: this.data.ScheduleId,
                    DeviceCount: this.data.DeviceCount,
                    SchoolClassId: this.currentSchoolClass.SchoolClassId,
                    Note: this.data.Note || '',
                    Participants: this.data.Participants,
                }
        }

        let result: any = await this.http.post('ScheduleOrderAdd', request).toPromise();

        if (result.Success) {
            $('#resultModalCenter').modal('toggle');

            setTimeout(() => {
                $('#resultModalCenter').modal('hide');
                this.router.navigate(['/schedule']);
            }, 5000);
        } else {
            this.failMessage = result.Message;
            $('#failModalCenter').modal('toggle');
        }

    }
}
