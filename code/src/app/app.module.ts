import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NgModule } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule, DatePipe } from '@angular/common';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import { DragAndDropModule } from 'angular-draggable-droppable';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { CoreService } from '../common/coreService';
import { LoadingService, NavigateServce } from '../common/commonService';
import { AuthenticationService } from '../common/authenticationService';
import { HeaderComponent } from './header/header.component';
import { NavComponent } from './nav/nav.component';
import { FooterComponent } from './footer/footer.component';
import { ModalComponent } from './modal/modal.component';
import { FilterPipe, SafePipe, TruncatePipe, HideNamePipe  } from '../common/pipe';

import { HomeComponent } from './home/home.component';
import { NewsListComponent } from './news-list/news-list.component';
import { NewsInfoComponent } from './news-info/news-info.component';
import { ServiceInfoComponent } from './service-info/service-info.component';
import { LearningOutcomesComponent } from './learning-outcomes/learning-outcomes.component';
import { VideoListComponent } from './video-list/video-list.component';
import { TeacherComponent } from './teacher/teacher.component';
import { ScheduleComponent } from './schedule/schedule.component';
import { DistributionComponent } from './distribution/distribution.component';
import { ReservationComponent } from './reservation/reservation.component';
import { CalendarComponent } from './calendar/calendar.component';
import { ActivityInfoComponent } from './activity-info/activity-info.component';
import { ReservationFormComponent } from './reservation-form/reservation-form.component';
import { CalendarModule, DateAdapter } from 'angular-calendar';
import { GroupingComponent } from './grouping/grouping.component';
import { ClassListComponent } from './class-list/class-list.component';
import { ClassInfoComponent } from './class-info/class-info.component';
import { StudentListComponent } from './student-list/student-list.component';
import { LearningProgressOrderbyGroupComponent } from './learning-progress-orderby-group/learning-progress-orderby-group.component';
import { LearningProgressOrderbyTopicComponent } from './learning-progress-orderby-topic/learning-progress-orderby-topic.component';
import { AnswerRecordComponent } from './answer-record/answer-record.component';
import { StudentEditComponent } from './student-edit/student-edit.component';
import { StudentComponent } from './student/student.component';
import { JoinClassComponent } from './join-class/join-class.component';
import { ReportPlanComponent } from './report-plan/report-plan.component';
import { ReportPlanEditComponent } from './report-plan-edit/report-plan-edit.component';
import { QrcodeComponent } from './qrcode/qrcode.component';
import { StudentQrcodeComponent } from './student-qrcode/student-qrcode.component';
import { LearningProgressComponent } from './learning-progress/learning-progress.component';
import { CreationComponent } from './creation/creation.component';
import { GroupRecordComponent } from './group-record/group-record.component';
import { TopicCreationComponent } from './topic-creation/topic-creation.component';
import { TopicListComponent } from './topic-list/topic-list.component';
import { CreationFromGroupComponent } from './creation-from-group/creation-from-group.component';
import { GroupTopicListComponent } from './group-topic-list/group-topic-list.component';
import { TopicViewComponent } from './topic-view/topic-view.component';
import { AddClassComponent } from './add-class/add-class.component';
import { PersonalInfoComponent } from './personal-info/personal-info.component';
import { NgAutoCompleteModule, NgAutoCompleteComponent } from "ng-auto-complete";
import { ClassListImportedComponent } from './class-list-imported/class-list-imported.component';
import { ImportClassListComponent } from './import-class-list/import-class-list.component';
import { NgxDonutChartModule } from 'ngx-doughnut-chart';
import { TopicNoteComponent } from './topic-note/topic-note.component';

@NgModule({
    declarations: [
        AppComponent,
        HomeComponent,
        FooterComponent,
        HeaderComponent,
        NavComponent,
        ModalComponent,
        NewsListComponent,
        NewsInfoComponent,
        ServiceInfoComponent,
        LearningOutcomesComponent,
        VideoListComponent,
        FilterPipe,
        HideNamePipe,
        SafePipe,
        TruncatePipe,
        TeacherComponent,
        ScheduleComponent,
        DistributionComponent,
        ReservationComponent,
        CalendarComponent,
        ActivityInfoComponent,
        ReservationFormComponent,
        GroupingComponent,
        ClassListComponent,
        ClassInfoComponent,
        StudentListComponent,
        LearningProgressOrderbyGroupComponent,
        LearningProgressOrderbyTopicComponent,
        AnswerRecordComponent,
        StudentEditComponent,
        StudentComponent,
        JoinClassComponent,
        ReportPlanComponent,
        ReportPlanEditComponent,
        QrcodeComponent,
        StudentQrcodeComponent,
        LearningProgressComponent,
        CreationComponent,
        GroupRecordComponent,
        TopicCreationComponent,
        TopicListComponent,
        CreationFromGroupComponent,
        GroupTopicListComponent,
        TopicViewComponent,
        AddClassComponent,
        PersonalInfoComponent,
        ClassListImportedComponent,
        ImportClassListComponent,
        TopicNoteComponent
    ],
    imports: [
        BrowserModule,
        AppRoutingModule,
        HttpClientModule,
        FormsModule,
        CommonModule,
        DragDropModule, // CDK
        DragAndDropModule, // Third party for grouping page, its can be scrolling when dragging. 
        ScrollingModule,
        BrowserAnimationsModule,
        NgAutoCompleteModule,
        NgxDonutChartModule,
        CalendarModule.forRoot({
            provide: DateAdapter,
            useFactory: adapterFactory
        }),
    ],
    providers: [
        CoreService,
        LoadingService,
        NavigateServce,
        AuthenticationService,
        DatePipe,
    ],
    bootstrap: [ AppComponent ]
})
export class AppModule { }
