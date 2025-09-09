import { Component, OnInit, OnChanges, ElementRef, Input, SimpleChanges } from '@angular/core';

declare var QRCode;

@Component({
  selector: 'app-qrcode',
  templateUrl: './qrcode.component.html',
  styleUrls: ['./qrcode.component.scss']
})
export class QrcodeComponent implements OnInit, OnChanges {

  @Input()
  private data;
  @Input()
  public className;
  private qrcode: any;

  constructor(private element: ElementRef) { }

  ngOnInit() {
    this.qrcode = new QRCode(this.element.nativeElement, {
      text: this.data,
      correctLevel: QRCode.CorrectLevel.L
    });
    this.setImageStyle();
  }

  ngOnChanges(changes: SimpleChanges) {

    if (changes.data.currentValue !== changes.data.previousValue) {
      this.qrcode.clear();
      this.qrcode.makeCode(changes.data.currentValue);
      this.setImageStyle();
    }

  }

  private setImageStyle() {
    setTimeout(() => {
      let img = this.element.nativeElement.children[2];
      if (this.className) {
        this.className.split(' ').forEach(item => {
          img.classList.add(item);
        });
      } else {
        img.classList.add('img-fluid');
        img.classList.add('border');
        img.classList.add('mb-3');
      }
      img.style.display = 'inline-block';
    }, 150);
  }

}
