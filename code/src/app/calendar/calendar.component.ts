import {
  Component,
  OnInit,
  ChangeDetectorRef,
  ChangeDetectionStrategy,
  ViewChild,
  TemplateRef
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, BehaviorSubject } from 'rxjs';
import { DatePipe } from '@angular/common';
import { CoreService } from '../../common/coreService';
import { environment } from './../../environments/environment';
import {
  CalendarEvent,
  CalendarEventAction,
  CalendarEventTimesChangedEvent,
  CalendarView,
  CalendarDateFormatter
} from 'angular-calendar';
import {
  startOfDay,
  endOfDay,
  subDays,
  addDays,
  endOfMonth,
  isSameDay,
  isSameMonth,
  addHours
} from 'date-fns';
import { CustomDateFormatter } from '../../common/pipe';
import { AuthenticationService } from '../../common/authenticationService';
import { LoadingService } from '../../common/commonService';
import { uniqBy } from 'lodash';
import { filter } from 'rxjs/operators';

declare var $;
const Colors: any = {
  Red: {
    primary: '#fa7889',
    secondary: '#fa7889'
  },
  Blue: {
    primary: '#23daa5',
    secondary: '#23daa5'
  }
};
const EVENT_STATUS = {
  ALLOW: '可預約',
  NOT_ALLOW: '不可預約'
}
const SCHEDULE_TIME_FORMATE = 'yyyy/MM';

@Component({
  selector: 'app-calendar',
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.scss'],
  providers: [
    {
      provide: CalendarDateFormatter,
      useClass: CustomDateFormatter
    }
  ]
})
export class CalendarComponent implements OnInit {

  public schedule: any = {};
  public view: CalendarView = CalendarView.Month;
  public CalendarView = CalendarView;
  private _viewDate: Date = new Date();
  public events: CalendarEvent[];
  public refresh: Subject<any> = new Subject();
  public activeDayIsOpen = false;
  public isBlackList = false;
  public blackListInfo = {} as any;
  public isReady = false;

  public tabs: any[];
  public allEvent: any[];

  _sub = {
    currentTab: new BehaviorSubject<any>(null),
    currentEvent: new BehaviorSubject<any>(null),
    allEventRadioBox: new BehaviorSubject<any[]>(null),
    allEventList: new BehaviorSubject<any[]>(null),
  };

  public set viewDate(value) {
    this._viewDate = value;
  }

  public get viewDate() {
    return this._viewDate;
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: CoreService,
    private datePipe: DatePipe,
    private auth: AuthenticationService,
    private loading: LoadingService,
  ) { }

  ngOnInit() {
    this.isBlackList = this.auth.getUser() ? this.auth.getUser().BlackList : false;

    if (this.isBlackList) {
      this.loadBlackListInfo();
    } else {
      this._sub.currentTab.pipe(
        filter(item => item),
      ).subscribe(item => {
        this.getEvents(item.ServiceId, this.datePipe.transform(this.viewDate, SCHEDULE_TIME_FORMATE));
      });

      this._sub.allEventRadioBox.pipe(
        filter(item => item && item.length > 0),
      ).subscribe(item => {
        this._sub.currentEvent.next({});
      });

      this._sub.currentEvent.pipe(
        filter(item => item),
      ).subscribe(({ ScheduleType }) => {
        const result = ScheduleType ? this.allEvent.filter(event => event.ScheduleType === ScheduleType) : [...this.allEvent];

        this._sub.allEventList.next(uniqBy(result, 'Title'));
        this.events = this.initEvent(result);
        this.refresh.next();
      });

      this.loadData();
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

  private async loadData() {
    this.loading.setIsLoading$(true);

    const reservations = await this.http.get('Reservation').toPromise() as any[];
    this.tabs = uniqBy(reservations, 'ServiceId');

    if (this.tabs.length > 0) {
      this._sub.currentTab.next(this.tabs[0]);
    }

    this.loading.setIsLoading$(false);
  }

  handleTabChange(currentTab) {
    this._sub.currentTab.next(currentTab);
  }

  // 點擊日期後事件開合
  public dayClicked({ date, events }: { date: Date; events: CalendarEvent[] }): void {
    if (isSameMonth(date, this.viewDate)) {
      this.viewDate = date;
      if (
        (isSameDay(this.viewDate, date) && this.activeDayIsOpen === true) ||
        events.length === 0
      ) {
        this.activeDayIsOpen = false;
      } else {
        this.activeDayIsOpen = true;
      }
    }
  }

  private getEvents(serviceId, date) {

    this.isReady = true;
    this.http.post(`Calendar`, {
      ServiceId: serviceId,
      ScheduleTime: date
    }).subscribe(result => {
      this.allEvent = result as any[];
      this._sub.allEventRadioBox.next(uniqBy(result, 'ScheduleType'));
    });
  }

  private initEvent(events: any[]): CalendarEvent[] {
    return events.map(event => {
      return {
        id: event.ScheduleId,
        start: startOfDay(new Date(event.ScheduleOpenTime)),
        end: startOfDay(new Date(event.ScheduleCloseTime)),
        title: this.getEventTitle(event),
        color: event.Status === EVENT_STATUS.NOT_ALLOW ? Colors.Red : Colors.Blue,
        resizable: {
          beforeStart: false,
          afterEnd: false
        },
        draggable: false,
        meta: event.Status,
      }
    }) as CalendarEvent[];
  }

  private getEventTitle({ Title, Status, TimeSlotType, ScheduleOpenTime, ScheduleCloseTime, DeviceType, DeviceCount, Price }) {
    ScheduleOpenTime = ScheduleOpenTime || '';
    ScheduleCloseTime = ScheduleCloseTime || '';
    return `${Price ? '<span class="text-white bg-danger">【付費活動】</span>' : '<span class="text-white bg-primary">【免費活動】</span>'} ${TimeSlotType}${ScheduleOpenTime.split(" ").pop()}~${ScheduleCloseTime.split(" ").pop()} ${Title}(${Status}，${DeviceType}${DeviceCount}台)`
  }

  public handleEvent(action: string, event: CalendarEvent): void {
    if (event.meta === EVENT_STATUS.NOT_ALLOW) return;
    this.router.navigate([
      '/activity-info',
      this._sub.currentTab.getValue().ServiceId,
      this._sub.currentTab.getValue().ScheduleId, event.id
    ]);
  }

  public handleViewDateChange(activeDayIsOpen: boolean) {

    this.activeDayIsOpen = activeDayIsOpen;

    // fix calender初始月曆不會出現 2023/01/06
    if (this._sub.allEventList.value) {
      this._sub.allEventList.value.length = 0;
    }


    this.getEvents(
      this._sub.currentTab.getValue().ServiceId,
      this.datePipe.transform(this._viewDate, SCHEDULE_TIME_FORMATE),
    );
  }

  public getCalDayStyle(events: any[]) {
    return events.some(item => item.meta === EVENT_STATUS.ALLOW) ?
      { 'background-color': 'rgb(35, 218, 165)' }
      :
      { 'background-color': 'gray' };
  }
}
