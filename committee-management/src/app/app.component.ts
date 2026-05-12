import { Component } from '@angular/core';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false,
  animations: [
    trigger('routeAnimation', [
      transition('* <=> *', [
        style({
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          opacity: 0,
          transform: 'translateX(100px)'
        }),
        animate(
          '300ms ease-in-out',
          style({
            opacity: 1,
            transform: 'translateX(0)'
          })
        )
      ])
    ])
  ]
})
export class AppComponent {
  title = 'committee-management';

  getAnimationData(outlet: any) {
    return outlet?.activatedRouteData?.['animation'];
  }
}
