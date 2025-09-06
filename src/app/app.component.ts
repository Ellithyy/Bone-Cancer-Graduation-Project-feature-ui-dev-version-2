import { Component } from '@angular/core';
import { RouterOutlet, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from './navbar/navbar.component';
import { RegisterComponent } from './Registeration/register/register.component';
import { LoginComponent } from "./login/login/login.component";
import { NewsFeedComponent } from './news-feed/news-feed.component';
import { HomeComponent } from "./home/home.component";
import { DarkModeComponent } from "./dark-mode/dark-mode.component";
import { DashboardComponent } from "./dashboard/dashboard.component";
import { FooterComponent } from "./footer/footer.component";


@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet, RouterModule, NavbarComponent, FooterComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'BoneCancerInterface';
}
