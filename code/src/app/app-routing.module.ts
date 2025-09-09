import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { NewsListComponent } from './news-list/news-list.component';
import { NewsInfoComponent } from './news-info/news-info.component';
import { VideoListComponent } from './video-list/video-list.component';
import { ServiceInfoComponent } from './service-info/service-info.component';
import { LearningOutcomesComponent } from './learning-outcomes/learning-outcomes.component';
import { TeacherComponent } from './teacher/teacher.component';
import { ScheduleComponent } from './schedule/schedule.component';
import { ReservationComponent } from './reservation/reservation.component';
import { CalendarComponent } from './calendar/calendar.component';
import { ActivityInfoComponent } from './activity-info/activity-info.component';
import { ReservationFormComponent } from './reservation-form/reservation-form.component';
import { DistributionComponent } from './distribution/distribution.component';
import { GroupingComponent } from './grouping/grouping.component';
import { ClassInfoComponent } from './class-info/class-info.component';
import { ClassListComponent } from './class-list/class-list.component';
import { StudentEditComponent } from './student-edit/student-edit.component';
import { JoinClassComponent } from './join-class/join-class.component';
import { StudentComponent } from './student/student.component';
import { ReportPlanComponent } from './report-plan/report-plan.component';
import { ReportPlanEditComponent } from './report-plan-edit/report-plan-edit.component';
import { StudentQrcodeComponent } from './student-qrcode/student-qrcode.component';
import { LearningProgressComponent } from './learning-progress/learning-progress.component';
import { CreationComponent } from './creation/creation.component';
import { GroupRecordComponent } from './group-record/group-record.component';
import { TopicListComponent } from './topic-list/topic-list.component';
import { CreationFromGroupComponent } from './creation-from-group/creation-from-group.component';
import { GroupTopicListComponent } from './group-topic-list/group-topic-list.component';
import { TopicViewComponent } from './topic-view/topic-view.component';
import { AddClassComponent } from './add-class/add-class.component';
import { PersonalInfoComponent } from './personal-info/personal-info.component';
import { ImportClassListComponent } from './import-class-list/import-class-list.component';
import { ClassListImportedComponent } from './class-list-imported/class-list-imported.component';
import { TopicNoteComponent } from './topic-note/topic-note.component';

const routes: Routes = [
    // 首頁
    { path: '', component: HomeComponent },
    // 最新消息 列表
    { path: 'news', component: NewsListComponent },
    // 最新消息 內頁
    { path: 'news/:id', component: NewsInfoComponent },
    // 宣傳影片
    { path: 'video', component: VideoListComponent },
    // 服務介紹
    { path: 'service/:id', component: ServiceInfoComponent },
    // 成果分享
    { path: 'learning-outcomes', component: LearningOutcomesComponent },
    // 會員中心 - 老師
    { path: 'teacher', component: TeacherComponent },
    // 我的科博行程
    { path: 'schedule', component: ScheduleComponent },
    // 學生清單
    { path: 'student-qrcode/:id', component: StudentQrcodeComponent },
    // 線上預約 - 預約行程
    // { path: 'reservation', component: ReservationComponent },
    // 線上預約 - 選擇日期(行事曆)
    { path: 'calendar', component: CalendarComponent },
    // 線上預約 - 行程介紹
    { path: 'activity-info/:serviceId/:calendarScheduleId/:scheduleId', component: ActivityInfoComponent },
    // 線上預約 - 選擇班級
    { path: 'reservation-form/:serviceId/:calendarScheduleId/:scheduleId', component: ReservationFormComponent },
    { path: 'distribution/:scheduleId/:schoolClassId', component: DistributionComponent },
    // 班級管理
    { path: 'class-list', component: ClassListComponent },
    // 匯入班級
    { path: 'import-class-list/:schoolCount', component: ImportClassListComponent },
    // 查看已匯入班級
    { path: 'class-list-imported/:schoolCount', component: ClassListImportedComponent },
    { path: 'class-info', component: ClassInfoComponent },
    { path: 'class-info/:id', component: ClassInfoComponent },
    { path: 'student-edit/:id', component: StudentEditComponent },
    { path: 'grouping/:scheduleId/:schoolClassId', component: GroupingComponent },
    // 學習進度檢視與下載
    { path: 'learning-progress/student', component: LearningProgressComponent },
    { path: 'learning-progress/teacher', component: LearningProgressComponent },
    // 跨服務 老師 分組紀錄
    { path: 'group-record/teacher/:serviceId/:schoolClassId/:scheduleId', component: GroupRecordComponent },
    // 跨服務 老師 依分組
    { path: 'group-record/group/:serviceId/:schoolClassId/:scheduleId', component: GroupRecordComponent },
    // 跨服務 老師 依分組 整組題目單
    { path: 'group-topic-list/:serviceId/:schoolClassId/:scheduleId/:groupCount', component: GroupTopicListComponent },
    // 跨服務 老師 依題目
    { path: 'topic-list/teacher/:serviceId/:schoolClassId/:scheduleId', component: TopicListComponent },
    // 跨服務 學生 依題目
    { path: 'topic-list/student/:serviceId/:schoolClassId/:scheduleId', component: TopicListComponent },
    // 創作 - 分組紀錄 個人紀錄
    { path: 'create/person/:serviceId/:schoolClassId/:scheduleId/:sysid', component: CreationComponent },
    { path: 'create/group/:serviceId/:schoolClassId/:scheduleId/:groupCount', component: CreationFromGroupComponent },
    { path: 'create/group/:serviceId/:schoolClassId/:scheduleId/:groupCount/:topicId', component: CreationFromGroupComponent },
    { path: 'create/topic/:serviceId/:schoolClassId/:scheduleId', component: CreationFromGroupComponent },
    { path: 'create/topic/:serviceId/:schoolClassId/:scheduleId/:topicId', component: CreationFromGroupComponent },
    // 學習心得與教案分享上傳
    { path: 'report-plan', component: ReportPlanComponent },
    // 學習心得與教案分享上傳
    { path: 'report-plan-edit', component: ReportPlanEditComponent },
    { path: 'report-plan-edit/:id', component: ReportPlanEditComponent },
    // 會員中心 - 學生
    { path: 'student', component: StudentComponent },
    // 我的班級
    { path: 'join-class', component: JoinClassComponent },
    // 題目預覽
    { path: 'topic-view/:id', component: TopicViewComponent },
    // 加入班級
    { path: 'add-class/:schoolCount', component: AddClassComponent },
    // 個資聲明
    { path: 'personal-info', component: PersonalInfoComponent },
    // 題目名詞
    { path: 'word/:noteId', component: TopicNoteComponent },

    { path: '**', redirectTo: '' },
];

@NgModule({
    imports: [
        RouterModule.forRoot(routes, {
            scrollPositionRestoration: 'enabled',
            anchorScrolling: 'enabled',
            scrollOffset: [0, 100], // [x, y]
        }),
    ],
    exports: [RouterModule]
})
export class AppRoutingModule { }
