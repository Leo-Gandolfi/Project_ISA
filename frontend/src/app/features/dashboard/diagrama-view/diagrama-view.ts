import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AgChartsModule } from 'ag-charts-angular';
import {
  AgCharts,
  AgFlowProportionChartOptions,
  AgSankeySeriesOptions,
} from "ag-charts-enterprise";
import "ag-charts-enterprise";
import clone from "clone";

@Component({
  selector: 'app-diagrama-view',
  standalone: true,
  imports: [
    CommonModule,
    AgChartsModule
  ],
  templateUrl: './diagrama-view.html',
  styleUrl: './diagrama-view.scss',
})
export class DiagramaView {
  public options: AgFlowProportionChartOptions;

  constructor() {
    this.options = {
      title: {
        text: "Company Revenue",
      },
      subtitle: {
        text: "2023",
      },
      data: [
        { from: "Licenses", to: "Revenue", size: 4 },
        { from: "Revenue", to: "Cost of Sales", size: 1 },
        { from: "Revenue", to: "Profit", size: 7 },
        { from: "Profit", to: "Other Expenses", size: 2 },
        { from: "Profit", to: "Operational Profit", size: 5 },
        { from: "Operational Profit", to: "Shareholders", size: 3 },
        { from: "Operational Profit", to: "Employee Bonuses", size: 2 },
      ],
      series: [
        {
          type: "sankey",
          fromKey: "from",
          toKey: "to",
          sizeKey: "size",
          sizeName: "Total (USD millions)",
          node: {
            alignment: "left",
          },
        },
      ],
    };
  }

  alignLeft = () => {
    const options = clone(this.options);
    (options.series![0] as AgSankeySeriesOptions).node!.alignment = "left";
    this.options = options;
  };

  alignRight = () => {
    const options = clone(this.options);
    (options.series![0] as AgSankeySeriesOptions).node!.alignment = "right";
    this.options = options;
  };

  alignCenter = () => {
    const options = clone(this.options);
    (options.series![0] as AgSankeySeriesOptions).node!.alignment = "center";
    this.options = options;
  };

  alignJustify = () => {
    const options = clone(this.options);
    (options.series![0] as AgSankeySeriesOptions).node!.alignment = "justify";
    this.options = options;
  };
}