import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CoreService } from '../../common/coreService';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { switchMap } from 'rxjs/operators';
import { groupBy, remove } from 'lodash';

import { environment } from '../../environments/environment';
import { SchoolClass } from '../../common/model';
import { AuthenticationService } from '../../common/authenticationService';
import { LoadingService } from '../../common/commonService';

declare var $, Array;

@Component({
    selector: 'app-grouping',
    templateUrl: './grouping.component.html',
    styleUrls: ['./grouping.component.scss'],
})
export class GroupingComponent implements OnInit {

    public data: SchoolClass;
    public students = {};
    public promiseResult = '';
    private currentScheduleId = '';
    
    public get groupList() {
        return Object.keys(this.students).filter(item => item && item !== '0');
    }

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private http: CoreService,
        private chRef: ChangeDetectorRef,
        private auth: AuthenticationService,
        private loading: LoadingService,
    ) { }

    ngOnInit() {
        this.loading.setIsLoading$(true);

        this.route.paramMap.pipe(
            switchMap((params: ParamMap) => this.getSchoolClassGroupPromise(params.get('scheduleId'), params.get('schoolClassId')))
        ).subscribe((schoolClassGroup: SchoolClass[]) => {
            if(!schoolClassGroup || schoolClassGroup.length === 0) return;

            this.data = schoolClassGroup[0];
            this.students = this.groupStudents(schoolClassGroup[0].Studentgroup);

            this.loading.setIsLoading$(false);
        });
    }

    private groupStudents(students: any[]):any {
        let studentGroup = groupBy(students, 'GroupCount');
        let result = {};

        Object.keys(studentGroup).forEach(function(key) {
            const captain = studentGroup[key].filter(student => student.CaptainStudent);
            const students = studentGroup[key].filter(student => !student.CaptainStudent);
            result[key] = {
                Captain: captain,
                Students: students,
            };
        });

        if(!result["0"]) 
            result["0"] = {
                Students: []
            };

        let totalGroupCount = Object.keys(result).length;
        let maxGroupCount = 0;
        if(totalGroupCount > 1) {
            maxGroupCount = Object.keys(result).map(item => +item).sort().pop();
        }

        Array(maxGroupCount).fill().forEach((item, index) => {
            result[index + 1] = result[index + 1] || {
                Captain: [],
                Students: [],
            };
        })

        // 如果一開始沒有組別 需要預設一組空的
        new Array(this.data.GroupCount).fill().forEach((item, index) => {
            result[index + 1] = result[index + 1] || {
                Captain: [],
                Students: [],
            };
        });

        return result;
    }

    public async confirmGroup() {
        let students = this.students;
        this.data = {
            ...this.data,
            GroupCount: Object.keys(this.students).length - 1,
            StudentGroup: Object.keys(this.students).reduce((previous, current) => {
                return previous.concat(students[current].Captain).concat(students[current].Students);
            }, []),
        };

        if (environment.production) {
            let result = await this.http.post(`SchoolClassScheduleGroupAdd`, {
                ticket: this.auth.getTicket(),
                SchoolClassId: this.data.SchoolClassId,
                SchoolName: this.data.SchoolName,
                GroupCount: this.data.GroupCount,
                ScheduleId: this.currentScheduleId,
                Studentgroup: this.data.Studentgroup.map(item => {
                    return {
                        sysid: item.sysid,
                        Name: item.Name,
                        GroupCount: item.GroupCount,
                        CaptainStudent: item.CaptainStudent,
                    }
                }),

            }).toPromise<any>();
            
            if(result.Success) {
                this.router.navigate(['/schedule']);
            } else {
                this.promiseResult = result.Message;
                $('#promiseResult').modal('toggle');
            }
        } else {
            console.log(this.data);
            this.router.navigate(['/schedule']);
        }
    }

    public getSchoolClassGroupPromise(scheduleId, schoolClassId) {
        this.currentScheduleId = scheduleId;
        if (environment.production) {
            return this.http.post(`SchoolClassScheduleGroupClass`, {
                ticket: this.auth.getTicket(),
                SchoolClassId: schoolClassId,
                ScheduleId: scheduleId,
            }).toPromise();
        } else {
            return this.http.get(`SchoolClassGroup`).toPromise();
        }
    }

    public removeStudent(array: any[], target: any) {
        target.GroupCount = 0;
        target.CaptainStudent = 0;
        this.students["0"].Students.push(target);
        remove(array, target);
    }

    public async outOfClass(student) {
        let result;

        if (environment.production) {
            result = await this.http.post(`SchoolClassScheduleGroupDelete`, {
                ticket: this.auth.getTicket(),
                SchoolClassId: this.data.SchoolClassId,
                ScheduleId: this.currentScheduleId,
                sysid: student.sysid
            }).toPromise();
        } else {
            result = await this.http.get(`SchoolClassGroupStudentLeave`).toPromise();
        }

        if(result.Success) {
            if(student.CaptainStudent) {
                this.removeStudent(this.students[student.GroupCount].Captain, student);
            } else {
                this.removeStudent(this.students[student.GroupCount].Students, student);
            }
        } else {
            this.promiseResult = result.Message;
            $('#promiseResult').modal('toggle');
        }
    }

    public onDropToGroup(currentGroup: any[], currentGroupCount, student, isCaptain) {
        remove(this.students[student.GroupCount][student.CaptainStudent ? 'Captain' : 'Students'], student);
        student.CaptainStudent = isCaptain ? 1 : 0;
        student.GroupCount = +currentGroupCount;
        currentGroup.push(student);
    }

    public cleanAllStudents() {
        const clearGroupCount = (item) => {
            item.GroupCount = 0;
            item.CaptainStudent = 0;
            return item;
        };
        const thisStudents = this.students;

        Object.keys(this.students).forEach(function(key) {
            if(!key || key === '0') return;

            let captains = thisStudents[key].Captain.map(clearGroupCount);
            let students = thisStudents[key].Students.map(clearGroupCount);

            thisStudents[key].Captain = [];
            thisStudents[key].Students = [];

            thisStudents["0"].Students = thisStudents["0"].Students.concat(captains).concat(students);
        });
    }

    public addGroup() {
        let studentGroupCount = Object.keys(this.students)
        .map(item => {
            return Number(item);
        })
        .filter(item => {
            return item > 0;
        });
        let newGroupCount = studentGroupCount.length;
        let start = 1;

        for(let i = 0; i <= newGroupCount; i++) {
            if(studentGroupCount.indexOf(start) === -1) {
                newGroupCount = start;
                break;
            } else {
                start++;
            }
        }

        this.students[newGroupCount] = {
            Captain: [],
            Students: [],
        };
    }

    public removeGroup(groupId) {
        const clearGroupCount = (item) => {
            item.GroupCount = 0;
            item.CaptainStudent = 0;
            return item;
        };
        const thisStudents = this.students;

        Object.keys(this.students).forEach(function(key) {
            if(!key || +key < +groupId) return;

            // 移除組別與該組學生
            if(+key === +groupId) {
                let captains = thisStudents[key].Captain.map(clearGroupCount);
                let students = thisStudents[key].Students.map(clearGroupCount);
    
                thisStudents[key].Captain = [];
                thisStudents[key].Students = [];
    
                thisStudents["0"].Students = thisStudents["0"].Students.concat(captains).concat(students);

                delete thisStudents[groupId];
            // 將後續組別往前移
            } else {
                thisStudents[key].Captain = thisStudents[key].Captain.map(item => {
                    item.GroupCount = Number(key) - 1;
                    return item;
                });
                thisStudents[key].Students = thisStudents[key].Students.map(item => {
                    item.GroupCount = Number(key) - 1;
                    return item;
                });

                thisStudents[Number(key) - 1] = thisStudents[key];
                delete thisStudents[key];
            }
        });
    }

}
