import { Component, OnInit } from "@angular/core";
import { ActivatedRoute, ParamMap, Router } from "@angular/router";
import { CoreService } from "../../common/coreService";
import { environment } from "./../../environments/environment";
import { AuthenticationService } from "../../common/authenticationService";
import { LoadingService } from "../../common/commonService";
import CONST from "../../common/constant";

declare var Array;
declare var $;

@Component({
  selector: "app-schedule",
  templateUrl: "./schedule.component.html",
  styleUrls: ["./schedule.component.scss"],
})
export class ScheduleComponent implements OnInit {
  public data: any = {};
  public schedulePage = {
    currentPage: 1,
    totalPage: 0,
    totalPageList: [],
  };
  public scheduleClosePage = {
    currentPage: 1,
    totalPage: 0,
    totalPageList: [],
  };
  public ITEM_PER_PAGE = 10;
  public SERVICE_TYPE_ICOBO = CONST.SERVICE_TYPE_ID.ICOBO;
  public SERVICE_TYPE_MOBILE = CONST.SERVICE_TYPE_ID.MOBILE;
  public icoboUrl = environment.icoboUrl;
  public priceUrl = environment.priceUrl;
  public price807Url = environment.price807Url;
  public TOPIC_STATUS_NON = "未分配";
  public redayToCancelSchedule;
  public cancelResult = "";
  public TEACHER_STUDENT = CONST.SERVICE_TITLE.TEACHER_STUDENT;
  public currentItem: any = {};
  public qrcode = "";
  public baseUrl = `${document.baseURI}add-class/`;
  public ticket = "";
  public isFetching = false;

  constructor(
    private http: CoreService,
    private auth: AuthenticationService,
    private loading: LoadingService,
    private router: Router
  ) {}

  async ngOnInit() {
    this.loading.setIsLoading$(true);

    this.ticket = this.auth.getTicket();

    this.data = await this.http
      .post("ScheduleList", { ticket: this.auth.getTicket() })
      .toPromise();

    this.data.Schedule = this.data.Schedule.sort(this.sortScheduleOpenTime);
    this.data.ScheduleClose = this.data.ScheduleClose.sort(
      this.sortScheduleOpenTime
    );

    this.schedulePage = this.initPageData(this.data.Schedule);
    this.scheduleClosePage = this.initPageData(this.data.ScheduleClose);

    this.loading.setIsLoading$(false);
  }

  private initPageData(list: any[]): any {
    const totalPage = Math.ceil(list.length / this.ITEM_PER_PAGE);
    return {
      currentPage: 1,
      totalPageList: Array(totalPage)
        .fill()
        .map((x, i) => i + 1),
      totalPage: totalPage,
    };
  }

  public previousPage(page) {
    if (page.currentPage > 1) {
      page.currentPage--;
    }
  }

  public nextPage(page) {
    if (page.currentPage < page.totalPage) {
      page.currentPage++;
    }
  }

  private sortScheduleOpenTime(c, n) {
    let a = c.ScheduleOpenTime.split("/").join("");
    let b = n.ScheduleOpenTime.split("/").join("");
    return a < b ? 1 : a > b ? -1 : 0;
  }

  public distribution(item) {
    if (item.SchoolClassStatus) {
      this.router.navigate([
        "/distribution",
        item.ScheduleId,
        item.SchoolClass.SchoolClassId,
      ]);
    } else {
      this.currentItem = item;
      $("#groupingModalCenter").modal("toggle");
    }
  }

  public goPersonalInfoPage() {
    window.open(`${document.baseURI}personal-info`, "_blank");
  }

  public async cancelSchedule() {
    let result;

    if(this.isFetching) return;

    this.isFetching = true;

    result = await this.http
      .post("ScheduleCancel", {
        ticket: this.auth.getTicket(),
        ScheduleId: this.redayToCancelSchedule.ScheduleId,
      })
      .toPromise();

    $("#cancelModalCenter").modal("toggle");

    if (result.Success) {
      this.redayToCancelSchedule.ScheduleStatus = true;
    } else {
      this.cancelResult = result.Message;
      $("#cancelResult").modal("toggle");
    }

    this.isFetching = false;
  }
}
