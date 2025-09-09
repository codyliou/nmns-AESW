import { Component, OnInit, AfterViewInit, Input, ChangeDetectorRef } from '@angular/core';

declare var $;

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit, AfterViewInit {

    private _data: any[];

    get data(): any[] {
        return this._data;
    }

    @Input()
    set data(value: any[]) {
        if(value) {
            this._data = value;
            this.chRef.detectChanges();
            this.initializeSlider();
        }
    }

    constructor(private chRef: ChangeDetectorRef) { }

    ngOnInit() {
    }

    ngAfterViewInit() {
    }

    private initializeSlider() {
        $('#header-banner').slick({
            autoplay: true,
            autoplaySpeed: 3000,
            dots: true,
            arrows: false
        });
    }

}
