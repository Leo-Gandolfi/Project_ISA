import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AngularSvgIconModule } from 'angular-svg-icon';

@Component({
  selector: 'app-resume',
  imports: [RouterModule, AngularSvgIconModule],
  templateUrl: './resume.html',
  styleUrl: './resume.scss'
})
export class Resume {

}
