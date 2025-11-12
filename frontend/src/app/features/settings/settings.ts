import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AngularSvgIconModule } from 'angular-svg-icon';

@Component({
  selector: 'app-settings',
  imports: [RouterModule, AngularSvgIconModule, CommonModule],
  templateUrl: './settings.html',
  styleUrl: './settings.scss'
})
export class Settings {

}
