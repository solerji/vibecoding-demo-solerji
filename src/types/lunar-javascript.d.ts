declare module 'lunar-javascript' {
  export class JieQi {
    getName(): string;
    getSolar(): Solar;
  }
  export class Lunar {
    static fromYmdHms(y: number, m: number, d: number, h: number, min: number, s: number): Lunar;
    toString(): string;
    getYear(): number;
    getMonth(): number;
    getDay(): number;
    getYearZhi(): string;
    getYearInChinese(): string;
    getMonthInChinese(): string;
    getDayInChinese(): string;
    getTimeZhi(): string;
    getYearShengXiao(): string;
    getJieQi(): string;
    getPrevJieQi(): JieQi;
    getNextJieQi(): JieQi;
    getDayYi(): string[];
    getDayJi(): string[];
    getDayChongDesc(): string;
    getDaySha(): string;
    getTimeYi(): string[];
    getTimeJi(): string[];
    getFestivals(): string[];
    getEightChar(): EightChar;
    getSolar(): Solar;
  }
  export class LunarYear {
    static fromYear(year: number): LunarYear;
    getYear(): number;
    getLeapMonth(): number;
  }
  export class Solar {
    static fromYmdHms(y: number, m: number, d: number, h: number, min: number, s: number): Solar;
    static fromDate(date: Date): Solar;
    getLunar(): Lunar;
    toYmdHms(): string;
    getYear(): number;
    getMonth(): number;
    getDay(): number;
    getHour(): number;
    getMinute(): number;
  }
  export class DaYun {
    getStartAge(): number;
    getEndAge(): number;
    getStartYear(): number;
    getEndYear(): number;
    getGanZhi(): string;
    getLiuNian(): LiuNian[];
  }
  export class LiuNian {
    getYear(): number;
    getAge(): number;
    getGanZhi(): string;
  }
  export class Yun {
    getStartYear(): number;
    getStartMonth(): number;
    getStartDay(): number;
    isForward(): boolean;
    getDaYun(): DaYun[];
  }
  export class EightChar {
    getYear(): string;
    getMonth(): string;
    getDay(): string;
    getTime(): string;
    getYearGan(): string;
    getYearZhi(): string;
    getMonthGan(): string;
    getMonthZhi(): string;
    getDayGan(): string;
    getDayZhi(): string;
    getTimeGan(): string;
    getTimeZhi(): string;
    getYearNaYin(): string;
    getMonthNaYin(): string;
    getDayNaYin(): string;
    getTimeNaYin(): string;
    getYearWuXing(): string;
    getMonthWuXing(): string;
    getDayWuXing(): string;
    getTimeWuXing(): string;
    getYearXunKong(): string;
    getMonthXunKong(): string;
    getDayXunKong(): string;
    getTimeXunKong(): string;
    getYun(gender: number, sect?: number): Yun;
  }
}
