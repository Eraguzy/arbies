import { ArbiesAssets, AssetValues } from "@/lib/funding/assets"
import { HTTPParams } from "@/app/api/req-params"
import { AssetAndFdg, annualize8HourlyFunding } from "@/app/api/funding/utils"
import type { Dex } from "@/lib/funding/dexes/arbies"
import { NextRequest, NextResponse } from "next/server"
import { DexApiError, fetchDexJSON, dexErrorCatcher } from "@/lib/funding/misc"

// match Lighter pairs with the local registry ; they are mapped by ids on the api
export const LighterPairRegistry: Record<string, AssetValues> = {
  "SEI": ArbiesAssets.SEI,
  "2Z": ArbiesAssets["2Z"],
  "AAVE": ArbiesAssets.AAVE,
  "ASML": ArbiesAssets.ASML,
  "NMR": ArbiesAssets.NMR,
  "IWM": ArbiesAssets.IWM,
  "AVNT": ArbiesAssets.AVNT,
  "DASH": ArbiesAssets.DASH,
  "AAPL": ArbiesAssets.AAPL,
  "CRO": ArbiesAssets.CRO,
  "RIVER": ArbiesAssets.RIVER,
  "ARC": ArbiesAssets.ARC,
  "SPX": ArbiesAssets.SPX6900,
  "WTI": ArbiesAssets.CL,
  "MON": ArbiesAssets.MON,
  "SKR": ArbiesAssets.SKR,
  "PENDLE": ArbiesAssets.PENDLE,
  "BCH": ArbiesAssets.BCH,
  "WLD": ArbiesAssets.WLD,
  "SAMSUNGUSD": ArbiesAssets.SAMSUNG,
  "OP": ArbiesAssets.OP,
  "USDCAD": ArbiesAssets.USDCAD,
  "MET": ArbiesAssets.MET,
  "STABLE": ArbiesAssets.STABLE,
  "0G": ArbiesAssets["0G"],
  "COIN": ArbiesAssets.COIN,
  "HYPE": ArbiesAssets.HYPE,
  "STRK": ArbiesAssets.STRK,
  "AMZN": ArbiesAssets.AMZN,
  "SKY": ArbiesAssets.SKY,
  "USDJPY": ArbiesAssets.USDJPY,
  "NATGAS": ArbiesAssets.NATGAS,
  "DOT": ArbiesAssets.DOT,
  "USDCHF": ArbiesAssets.USDCHF,
  "AERO": ArbiesAssets.AERO,
  "XAG": ArbiesAssets.XAG,
  "AVAX": ArbiesAssets.AVAX,
  "SKHYNIXUSD": ArbiesAssets.SKHYNIX,
  "BRENTOIL": ArbiesAssets.BRENTOIL,
  "LIT": ArbiesAssets.LIT,
  "S": ArbiesAssets.S,
  "SNDK": ArbiesAssets.SNDK,
  "ETH": ArbiesAssets.ETH,
  "PLTR": ArbiesAssets.PLTR,
  "WLFI": ArbiesAssets.WLFI,
  "ASTER": ArbiesAssets.ASTER,
  "ONDO": ArbiesAssets.ONDO,
  "ZK": ArbiesAssets.ZK,
  "POPCAT": ArbiesAssets.POPCAT,
  "APEX": ArbiesAssets.APEX,
  "TAO": ArbiesAssets.TAO,
  "ADA": ArbiesAssets.ADA,
  "LINK": ArbiesAssets.LINK,
  "GMX": ArbiesAssets.GMX,
  "BMNR": ArbiesAssets.BMNR,
  "VIRTUAL": ArbiesAssets.VIRTUAL,
  "BERA": ArbiesAssets.BERA,
  "MSTR": ArbiesAssets.MSTR,
  "STBL": ArbiesAssets.STBL,
  "ENA": ArbiesAssets.ENA,
  "PENGU": ArbiesAssets.PENGU,
  "FARTCOIN": ArbiesAssets.FARTCOIN,
  "ICP": ArbiesAssets.ICP,
  "JUP": ArbiesAssets.JUP,
  "AUDUSD": ArbiesAssets.AUDUSD,
  "GOOGL": ArbiesAssets.GOOGL,
  "TSLA": ArbiesAssets.TSLA,
  "UNI": ArbiesAssets.UNI,
  "VVV": ArbiesAssets.VVV,
  "TRUMP": ArbiesAssets.TRUMP,
  "POL": ArbiesAssets.POL,
  "PAXG": ArbiesAssets.PAXG,
  "AXS": ArbiesAssets.AXS,
  "GBPUSD": ArbiesAssets.GBPUSD,
  "AMD": ArbiesAssets.AMD,
  "ZEC": ArbiesAssets.ZEC,
  "CC": ArbiesAssets.CC,
  "TIA": ArbiesAssets.TIA,
  "GRASS": ArbiesAssets.GRASS,
  "EURUSD": ArbiesAssets.EURUSD,
  "MEGA": ArbiesAssets.MEGA,
  "MNT": ArbiesAssets.MNT,
  "XCU": ArbiesAssets.XCU,
  "MORPHO": ArbiesAssets.MORPHO,
  "XMR": ArbiesAssets.XMR,
  "ROBO": ArbiesAssets.ROBO,
  "NEAR": ArbiesAssets.NEAR,
  "BNB": ArbiesAssets.BNB,
  "LDO": ArbiesAssets.LDO,
  "XLM": ArbiesAssets.XLM,
  "INTC": ArbiesAssets.INTC,
  "PYTH": ArbiesAssets.PYTH,
  "ZORA": ArbiesAssets.ZORA,
  "BTC": ArbiesAssets.BTC,
  "1000PEPE": ArbiesAssets.PEPE,
  "1000FLOKI": ArbiesAssets.FLOKI,
  "SUI": ArbiesAssets.SUI,
  "LINEA": ArbiesAssets.LINEA,
  "STRC": ArbiesAssets.STRC,
  "DYDX": ArbiesAssets.DYDX,
  "SPY": ArbiesAssets.SPY500,
  "XPL": ArbiesAssets.XPL,
  "FIL": ArbiesAssets.FIL,
  "KAITO": ArbiesAssets.KAITO,
  "DOGE": ArbiesAssets.DOGE,
  "MSFT": ArbiesAssets.MSFT,
  "HBAR": ArbiesAssets.HBAR,
  "SOL": ArbiesAssets.SOL,
  "LTC": ArbiesAssets.LTC,
  "EIGEN": ArbiesAssets.EIGEN,
  "CRCL": ArbiesAssets.CRCL,
  "TRX": ArbiesAssets.TRX,
  "XPT": ArbiesAssets.XPT,
  "1000BONK": ArbiesAssets.BONK,
  "ZRO": ArbiesAssets.ZRO,
  "FF": ArbiesAssets.FF,
  "XPD": ArbiesAssets.XPD,
  "NVDA": ArbiesAssets.NVDA,
  "META": ArbiesAssets.META,
  "PUMP": ArbiesAssets.PUMP,
  "SYRUP": ArbiesAssets.SYRUP,
  "XRP": ArbiesAssets.XRP,
  "AZTEC": ArbiesAssets.AZTEC,
  "1000SHIB": ArbiesAssets.SHIB,
  "ARB": ArbiesAssets.ARB,
  "CRV": ArbiesAssets.CRV,
  "USDKRW": ArbiesAssets.USDKRW,
  "XAU": ArbiesAssets.XAU,
  "NZDUSD": ArbiesAssets.NZDUSD,
  "HYUNDAIUSD": ArbiesAssets.HYUNDAI,
  "HOOD": ArbiesAssets.HOOD,
  "USELESS": ArbiesAssets.USELESS,
  "JTO": ArbiesAssets.JTO,
  "WIF": ArbiesAssets.WIF,
  "ETHFI": ArbiesAssets.ETHFI,
  "APT": ArbiesAssets.APT,
  "CHIP": ArbiesAssets.CHIP,
  "OPENAI": ArbiesAssets.OPENAI,
  "STABLECOINX": ArbiesAssets.STABLECOINX,
  "ANSEM": ArbiesAssets.ANSEM,
  "SOXL": ArbiesAssets.SOXL,
  "XIAOMI": ArbiesAssets.XIAOMI,
  "FOLKS": ArbiesAssets.FOLKS,
  "DATA": ArbiesAssets.DATA,
  "TSM": ArbiesAssets.TSM,
  "RAY": ArbiesAssets.RAY,
  "CBRS": ArbiesAssets.CBRS,
  "US10Y": ArbiesAssets.US10Y,
  "GEV": ArbiesAssets.GEV,
  "DELL": ArbiesAssets.DELL,
  "CAP": ArbiesAssets.CAP,
  "MINIMAX": ArbiesAssets.MINIMAX,
  "PRL": ArbiesAssets.PRLRESEARCH,
  "CXMT": ArbiesAssets.CXMT,
  "NBIS": ArbiesAssets.NBIS,
  "SHEIN": ArbiesAssets.SHEIN,
  "SMIC": ArbiesAssets.SMIC,
  "BABA": ArbiesAssets.BABA,
  "CTR": ArbiesAssets.CTR,
  "STONK": ArbiesAssets.STONK,
  "BB": ArbiesAssets.BB,
  "GRAM": ArbiesAssets.GRAM,
  "PONS": ArbiesAssets.PONS,
  "AI": ArbiesAssets.AI,
  "BIO": ArbiesAssets.BIO,
  "DRV": ArbiesAssets.DRV,
  "DRAM": ArbiesAssets.DRAM,
  "UNITREE": ArbiesAssets.UNITREE,
  "ZHIPU": ArbiesAssets.ZHIPU,
  "BOT": ArbiesAssets.BOT,
  "LITE": ArbiesAssets.LITE,
  "MU": ArbiesAssets.MU,
  "H100": ArbiesAssets.H100,
  "CRWV": ArbiesAssets.CRWV,
  "RKLB": ArbiesAssets.RKLB,
  "1000NOT": ArbiesAssets.NOT,
  "WEN": ArbiesAssets.WEN,
  "SKHY": ArbiesAssets.SKHY,
  "NOW": ArbiesAssets.NOW,
  "CASHCAT": ArbiesAssets.CASHCAT,
  "MRNA": ArbiesAssets.MRNA,
  "ORCL": ArbiesAssets.ORCL,
  "MRVL": ArbiesAssets.MRVL,
  "TTWO": ArbiesAssets.TTWO,
  "SPCX": ArbiesAssets.SPCX,
  "TENCENT": ArbiesAssets.TENCENT,
  "IBM": ArbiesAssets.IBM,
  "QNT": ArbiesAssets.QUANT,
  "QQQ": ArbiesAssets.QQQ,
  "EWY": ArbiesAssets.KOSPI,
  "TUR30": ArbiesAssets.BIST30,
  "XTEN": ArbiesAssets.XTEN,
  "KIOXIA": ArbiesAssets.KIOXIA,
  "KORU": ArbiesAssets.KORU,
  "AAOI": ArbiesAssets.AAOI,
  "IREN": ArbiesAssets.IREN,
  "ASELS": ArbiesAssets.ASELS,
  "AVGO": ArbiesAssets.AVGO,
  "BE": ArbiesAssets.BE,
  "GME": ArbiesAssets.GME,
  "ANT": ArbiesAssets.ANTHROPIC,
  "VARIATIONAL": ArbiesAssets.VARIATIONAL,
  "INJ": ArbiesAssets.INJ,
  "SOXS": ArbiesAssets.SOXS,
  "NET": ArbiesAssets.NET,
  "EVAA": ArbiesAssets.EVAA,
  "ALGO": ArbiesAssets.ALGO,
  "NFLX": ArbiesAssets.NFLX,
  "NIGHT": ArbiesAssets.NIGHT,
  "PURRDAT": ArbiesAssets.PURRDAT,
  "TQQQ": ArbiesAssets.TQQQ,
  "PFG": ArbiesAssets.PFG,
}

const LgtrApiUrl = "https://mainnet.zklighter.elliot.ai/api/v1";

const LgtrApiUrlEndpoints = {
  markets: "/markets",
  fundings: "/fundings",
  fundingRates: "/funding-rates",
};

type LighterData = {
  exchange: string;
  symbol: string;
  rate: number;
};

export const LighterDex: Dex = {
  Name: "Lighter",
  PairRegistry: LighterPairRegistry,
  ApiUrl: LgtrApiUrl,
  ApiUrlEndpoints: LgtrApiUrlEndpoints,

  async GetCurrentFunding(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const pairs = searchParams.get(HTTPParams.assets)?.split(",") || [];
    const LgtrApiTimeoutMs = 5000;

    const url = LgtrApiUrl + LgtrApiUrlEndpoints.fundingRates;
    let data;
    try {
      data = await fetchDexJSON(
        LighterDex.Name,
        url,
        {
          method: "GET",
          headers: { accept: "application/json" },
        },
        LgtrApiTimeoutMs,
      );
      if (!data || !Array.isArray(data.funding_rates)) {
        throw new DexApiError(LighterDex.Name, url, "invalid-data");
      }
    } catch (err) {
      return dexErrorCatcher(LighterDex.Name, err);
    }

    const assetsAndFundings: AssetAndFdg[] = data.funding_rates
      .filter((universe: LighterData) =>
        universe.exchange.toLowerCase() === LighterDex.Name.toLowerCase() &&
        pairs.includes(LighterPairRegistry[universe.symbol])
      )
      .map((universe: LighterData) => {
        return {
          name: LighterPairRegistry[universe.symbol],
          funding: annualize8HourlyFunding(universe.rate),
        };
      });

    return NextResponse.json(assetsAndFundings);
  },

  GetHstyFunding() {
    return undefined;
  },
}
