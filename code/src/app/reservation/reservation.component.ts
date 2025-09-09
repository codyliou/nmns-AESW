import { Component, OnInit } from '@angular/core';
import { CoreService } from '../../common/coreService';
import { uniqBy } from 'lodash';
import { LoadingService } from '../../common/commonService';

@Component({
    selector: 'app-reservation',
    templateUrl: './reservation.component.html',
    styleUrls: ['./reservation.component.scss']
})
export class ReservationComponent implements OnInit {

    public data: any[];
    public tags: any[];
	public currentTag;

    constructor(
        private http: CoreService,
        private loading: LoadingService,
    ) { }

    async ngOnInit() {
        this.loading.setIsLoading$(true);

        this.data = await this.http.get('Reservation').toPromise() as any[];
        this.tags = uniqBy(this.data.map(item => { return { id: item.ServiceId, name: item.ServiceTitle } }), 'id');
        this.currentTag = this.tags.length > 0 ? this.tags[0].id : '';

        this.loading.setIsLoading$(false);
    }

}
