import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { CoreService } from '../../common/coreService';
import { LoadingService } from '../../common/commonService';
import { switchMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { AuthenticationService } from '../../common/authenticationService';
import CONSTANT from '../../common/constant';

@Component({
  selector: 'app-creation',
  templateUrl: './creation.component.html',
  styleUrls: ['./creation.component.scss']
})
export class CreationComponent implements OnInit {

  currentServiceId;
  currentSchoolClassId;
  currentScheduleId;
  currentSysid;
  data: any = {};
  isTeacher: boolean;

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private router: Router,
    private auth: AuthenticationService,
    private loading: LoadingService,
  ) { }

  ngOnInit() {
    this.auth.getUser$().subscribe(user => {
        this.isTeacher = user.Identity === CONSTANT.USER_TYPE.TEACHER;
    })
    this.route.paramMap.subscribe(params => {
      this.currentServiceId = params.get('serviceId');
      this.currentSchoolClassId = params.get('schoolClassId');
      this.currentScheduleId = params.get('scheduleId');
      this.currentSysid = params.get('sysid');

      this.getLearningProgressPromise(
        params.get('serviceId'),
        params.get('schoolClassId'),
        params.get('scheduleId'),
        params.get('sysid'),
      );
    });
  }

  goBack() {
    if (this.isTeacher)
      this.router.navigate(['/group-record', 'teacher', this.currentServiceId, this.currentSchoolClassId, this.currentScheduleId]);
    else
      this.router.navigate(['/learning-progress', 'student']);
  }

  private getLearningProgressPromise(serviceId, schoolClassId, ScheduleId, sysid) {
    this.loading.setIsLoading$(true);

    this.http.post(`${environment.elasticSearchUrl}personal/_search`, {
      "query": {
        "bool": {
          "must": [
            { "match": { "sysid": sysid } },
            // { "match": { "ServiceId": serviceId } },
            // { "match": { "SchoolClassId": schoolClassId } },
            { "match": { "ScheduleId": ScheduleId } }
          ]
        }
      },
      "_source": [
        "Name",
        "ServiceId",
        "ServiceTitle",
        "Schedule.ScheduleId",
        "Schedule.ScheduleCloseTime",
        "Schedule.Title",
        "Schedule.StudentCount",
        "Schedule.TotalDone",
        "SchoolClass.SchoolClassId",
        "SchoolClass.TotalGrouptCount",
        "SchoolClass.SchoolName",
        "SchoolClass.Grade",
        "SchoolClass.SchoolClassName",
        "Topic.TopicId",
        "Topic.TopicType",
        "Topic.Title",
        "Topic.Sort",
        "Topic.Success",
        "Topic.Response",
        "Topic.FileUrl"
      ]
    }).subscribe((data: any) => {
      this.data = data.hits.total.value > 0 ? data.hits.hits[0]._source : {};

      if (!this.data.Topic) {
        this.data.Topic = data.hits.hits.filter(hit => hit._source.Topic).map(hit => hit._source.Topic)[0];
      }

      if (this.data.Topic) {
        this.data.Topic.sort((a, b) => {
          if (a.Sort > b.Sort) {
            return -1;
          } else if (a.Sort < b.Sort) {
            return 1;
          } else {
            return 0;
          }
        })
      };

      this.loading.setIsLoading$(false);
    });
  }

  public print() {
    window.print();
  }

}
