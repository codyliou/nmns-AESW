import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml, SafeStyle, SafeScript, SafeUrl, SafeResourceUrl } from '@angular/platform-browser';
import { CalendarDateFormatter, DateFormatterParams } from 'angular-calendar';
import { DatePipe } from '@angular/common';

const WEEK_TW = {
    Sun: '星期日',
    Mon: '星期一',
    Tue: '星期二',
    Wed: '星期三',
    Thu: '星期四',
    Fri: '星期五',
    Sat: '星期六',
};
const CODE = 'O';
declare var Array;

@Pipe({ name: 'filter' })
export class FilterPipe implements PipeTransform {
    transform(list: any[], key: string, value: string): any[] {
        if (list && list.length)
            return list.filter(item => item[key] === value);
        else
            return [];
    }
}

@Pipe({
    name: 'hideName'
})
export class HideNamePipe implements PipeTransform {

    constructor() { }

    public transform(value: any): string {
        if (!value) return value;

        let length = value.length;

        if (length === 1) {
            return value;
        }
        else if (length === 2) {
            return `${value[0]}${CODE}`;
        } else {
            return new Array(length).fill().map((item, index) => {
                if (index === 0 || index === length - 1) return value[index];
                return CODE;
            }).join('');
        }
    }

}

@Pipe({
    name: 'safe'
})
export class SafePipe implements PipeTransform {

    constructor(protected sanitizer: DomSanitizer) { }

    public transform(value: any, type: string): SafeHtml | SafeStyle | SafeScript | SafeUrl | SafeResourceUrl {
        switch (type) {
            case 'html':
                return this.sanitizer.bypassSecurityTrustHtml(value);
            case 'style':
                return this.sanitizer.bypassSecurityTrustStyle(value);
            case 'script':
                return this.sanitizer.bypassSecurityTrustScript(value);
            case 'url':
                return this.sanitizer.bypassSecurityTrustUrl(value);
            case 'resourceUrl':
                return this.sanitizer.bypassSecurityTrustResourceUrl(value);
            default:
                throw new Error(`Invalid safe type specified: ${type}`);
        }
    }
}

export class CustomDateFormatter extends CalendarDateFormatter {

    public monthViewColumnHeader({ date, locale }: DateFormatterParams): string {
        return WEEK_TW[new DatePipe(locale).transform(date, 'EEE', locale)];
    }

    public monthViewTitle({ date, locale }: DateFormatterParams): string {
        return new DatePipe(locale).transform(date, 'yyyy年MM月', locale);
    }

    // public weekViewColumnHeader({ date, locale }: DateFormatterParams): string {
    //     return new DatePipe(locale).transform(date, 'EEE', locale);
    // }

    // public dayViewHour({ date, locale }: DateFormatterParams): string {
    //     return new DatePipe(locale).transform(date, 'HH:mm', locale);
    // }
}

@Pipe({
    name: 'truncate'
})
export class TruncatePipe {
    transform(value: string, arg: number): string {
        let limit = arg || 10;
        let trail = '...';

        return value.length > limit ? value.substring(0, limit) + trail : value;
    }
}