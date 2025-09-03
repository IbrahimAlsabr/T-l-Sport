import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Olympic } from 'src/app/core/models/Olympic';
import { OlympicService } from 'src/app/core/services/olympic.service';

@Component({
	selector: 'app-home',
	templateUrl: './home.component.html',
	styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit, OnDestroy {
	public olympics$: Observable<Olympic[] | null>;
	public totalJOs$: Observable<number>;
	public totalCountries$: Observable<number>;
	public loading = true;
	public error = false;
	public chartOptions: any = {};

	private destroy$ = new Subject<void>();

	constructor(
		private olympicService: OlympicService,
		private router: Router
	) {
		this.olympics$ = this.olympicService.getOlympics();
		this.totalJOs$ = this.olympicService.getTotalJOs();
		this.totalCountries$ = this.olympicService.getTotalCountries();
	}

	ngOnInit(): void {
		// Load initial data
		this.olympicService.loadInitialData().pipe(
			takeUntil(this.destroy$)
		).subscribe({
			next: () => {
				this.loading = false;
			},
			error: () => {
				this.loading = false;
				this.error = true;
			}
		});

		// Subscribe to olympics data to create chart options
		this.olympics$.pipe(
			takeUntil(this.destroy$)
		).subscribe(olympics => {
			if (olympics && olympics.length > 0) {
				this.createChartOptions(olympics);
			}
		});
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	private createChartOptions(olympics: Olympic[]): void {
		const colors = [
			'#793D52',
			'#89A1DB',
			'#9780A1',
			'#BFE0F1',
			'#B8CBE7'
		];

		const data = olympics.map((country, index) => ({
			y: country.participations.reduce((sum, p) => sum + p.medalsCount, 0),
			name: country.country,
			id: country.id,
			color: colors[index % colors.length]
		}));

		this.chartOptions = {
			animationEnabled: true,
			title: {
				text: "Medals per Country",
				fontSize: 22,
				fontColor: "#04838F"
			},
			data: [{
				type: "pie",
				startAngle: -90,
				indexLabel: "{name}: {y}",
				yValueFormatString: "#,###",
				dataPoints: data,
				click: (e: any) => {
					const dataPoint = e.dataPoint;
					const countryId = dataPoint.id;
					this.router.navigate(['/country', countryId]);
				}
			}],
			theme: "light2",
			backgroundColor: "transparent",
			toolTip: {
				enabled: true,
				backgroundColor: "#04838F",
				titleFontColor: "#ffffff",
				contentFontColor: "#ffffff",
				cornerRadius: 8,
				borderColor: "#036b75",
				borderThickness: 2,
				contentFormatter: (e: any) => {
					const dataPoint = e.entries[0].dataPoint;
					return `<div style="padding: 8px;">
						<div style="font-weight: bold; margin-bottom: 5px; color: #fff; text-align: center;">${dataPoint.name}</div>
						<div style="font-size: 16px; color: #fff;">${dataPoint.y} Medals</div>
					</div>`;
				}
			},
			interactionEnabled: true,
			highlightEnabled: true,
			highlightColor: "#FFD700",
			highlightThickness: 3
		};
	}


}
