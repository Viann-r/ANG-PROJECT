import { Component, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';


@Component({
  selector: 'app-mob-nav',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './mob-nav.html',
  styleUrl: './mob-nav.css',
})
export class MobNav {
  isClicked = output();
}
