import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import { Activity, Clock3, CreditCard, Smartphone, TrendingUp, Wallet } from "lucide-react";

import { Coins as CoinsIcon } from "@phosphor-icons/react";

import { dashboardService } from "../../services/dashboard.service";

import type { DashboardStats } from "../../services/dashboard.service";

import {

  TransactionService,

  type Transaction

} from "../../services/transaction.service";

import toast from "react-hot-toast";

// =====================================================

// BRANDING DAS OPERADORAS / SERVIÇOS

// =====================================================

const providerBranding: Record<string, { logo: string }> = {

  UNITEL: { logo: "UNITEL.PNG" },

  MOVICEL: { logo: "MOVICEL.PNG" },

  AFRICELL: { logo: "AFRICELL.PNG" },

  NETONE: { logo: "NETONE.PNG" },

  DSTV: { logo: "DSTV.PNG" },

  ZAP: { logo: "ZAP1.PNG" },

  ZAP_SAT: { logo: "ZAP1.PNG" },

  "ZAP FIBRA": { logo: "ZAP2.PNG" },

  ZAP_MEDIA: { logo: "ZAP2.PNG" },

  ZAP2: { logo: "ZAP2.PNG" },

  ENDE: { logo: "ENDE.PNG" },

  EPAL: { logo: "EPAL.PNG" },

  STAS: { logo: "STAS.PNG" },

  "5LINHAS": { logo: "CINCO.PNG" },

  "5 LINHAS": { logo: "CINCO.PNG" },

  CINCO: { logo: "CINCO.PNG" },

  INT_VCH2: { logo: "AMAZON.PNG" },

  AMAZON: { logo: "AMAZON.PNG" },

  APPLE: { logo: "APPLE.PNG" },

  "GOOGLE PLAY": { logo: "GOOGLEPLAY.PNG" },

  GOOGLE: { logo: "GOOGLEPLAY.PNG" },

  NETFLIX: { logo: "NETFLIX.PNG" },

  SPOTIFY: { logo: "SPOTIFY.PNG" },

  PLAYSTATION: { logo: "TEAM.PNG" },

  TEAM: { logo: "TEAM.PNG" },

  XBOX: { logo: "XBOX.PNG" },

  BOLT: { logo: "BOLT.PNG" },

  FLIXBUS: { logo: "FLIXBUS.PNG" },

  PREMIERBET: { logo: "Premiebet.png" },

  PBET: { logo: "Premiebet.png" },

  BANTUBET: { logo: "BantuBet.png" },

  BBET: { logo: "BantuBet.png" },

  ELEPHANTBET: { logo: "Elephantbet.png" },

  EBET: { logo: "Elephantbet.png" },

  AFRIBET: { logo: "AfriBet.png" },

  ABET: { logo: "AfriBet.png" },

  MOBET: { logo: "Mobet.png" },

  MELBET: { logo: "MelBet.png" },

  MGMBET: { logo: "MelBet.png" },

  KWANZABET: { logo: "Kwanzabet.png" },

  "888BETS": { logo: "888Bets.png" },

  "888BET": { logo: "888Bets.png" },

  "888": { logo: "888Bets.png" }

};

// Nomes de pacotes e produtos DSTV reconhecidos no catálogo atual.

// A identificação afeta apenas o logótipo apresentado; não altera os dados da transação.

const dstvPlanNames = [

  "FACIL 7D", "INICIAL 7D", "SELECT 7D", "DESPORTO 7D",

  "FACIL", "INICIAL", "SELECT", "DESPORTO", "GRANDE MAIS",

  "ULTRA", "PREMIUM", "MEGA", "CHINA", "FRENCH TCH",

  "FRENCH", "FRENCH PLUS", "INDIA", "BUE INDIA",

  "PREMIUM INDIA", "FRENCH CIS BUE", "FRENCH CIS PREMIUM",

  "PREMIUM BUE INDIA", "FRENCH CIS PREMIUM BUE",

  "BOX OFFICE", "NORMAL", "EXTRAVIEW", "HD PVR"

];

const rechargeImages = import.meta.glob<string>(

  "../../assets/recharges/*.{png,PNG,jpg,JPG,jpeg,JPEG,webp,WEBP}",

  {

    eager: true,

    import: "default"

  }

);

type DashboardTransaction = Transaction;

export default function Dashboard() {

  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState<DashboardStats | null>(null);

  const [transactions, setTransactions] = useState<DashboardTransaction[]>([]);

  const [successfulSales, setSuccessfulSales] = useState(0);

  const [dynamicOperator, setDynamicOperator] = useState<string>("Sem dados");

  useEffect(() => {

    loadStats();

  }, []);

  const normalizeBrandKey = (value: string = "") =>

    value

      .toUpperCase()

      .normalize("NFD")

      .replace(/[\u0300-\u036f]/g, "")

      .replace(/[+\_-]+/g, " ")

      .replace(/\s+/g, " ")

      .trim();

  const getOperatorName = (tx: DashboardTransaction) => {

    const directProvider =

      tx?.metadata?.providerName ??

      tx?.metadata?.partnerName ??

      null;

    if (directProvider) {

      const normalizedProvider = normalizeBrandKey(directProvider);

      const directMap: Record<string, string> = {

        UNITEL: "UNITEL",

        BAZZA: "UNITEL",

        MOVICEL: "MOVICEL",

        AFRICELL: "AFRICELL",

        NETONE: "NETONE",

        DSTV: "DSTV",

        ZAP: "ZAP",

        "ZAP SAT": "ZAP_SAT",

        "ZAP FIBRA": "ZAP FIBRA",

        "ZAP MEDIA": "ZAP_MEDIA",

        ENDE: "ENDE",

        EPAL: "EPAL",

        STAS: "STAS",

        "5LINHAS": "5LINHAS",

        "5 LINHAS": "5 LINHAS",

        CINCO: "CINCO",

        INT_VCH2: "INT_VCH2",

        AMAZON: "AMAZON",

        APPLE: "APPLE",

        "GOOGLE PLAY": "GOOGLE PLAY",

        GOOGLE: "GOOGLE",

        NETFLIX: "NETFLIX",

        SPOTIFY: "SPOTIFY",

        PLAYSTATION: "PLAYSTATION",

        TEAM: "TEAM",

        XBOX: "XBOX",

        BOLT: "BOLT",

        FLIXBUS: "FLIXBUS",

        PREMIERBET: "PREMIERBET",

        PBET: "PBET",

        BANTUBET: "BANTUBET",

        BBET: "BBET",

        ELEPHANTBET: "ELEPHANTBET",

        EBET: "EBET",

        AFRIBET: "AFRIBET",

        ABET: "ABET",

        MOBET: "MOBET",

        MELBET: "MELBET",

        MGMBET: "MGMBET",

        KWANZABET: "KWANZABET",

        "888BETS": "888BETS",

        "888BET": "888BET",

        "888": "888",

      };

      if (directMap[normalizedProvider]) {

        return directMap[normalizedProvider];

      }

      const brandingMatch = Object.keys(providerBranding).find(key => {

        const normalizedKey = normalizeBrandKey(key);

        return (

          normalizedKey === normalizedProvider ||

          normalizedProvider.includes(normalizedKey) ||

          normalizedKey.includes(normalizedProvider)

        );

      });

      if (brandingMatch) {

        return brandingMatch;

      }

    }

    const sources = [

      tx?.metadata?.serviceName,

      tx?.metadata?.serviceGroupName,

      tx?.metadata?.planName,

      tx?.metadata?.plan,

      tx?.description,

      tx?.metadata?.providerName,

      tx?.metadata?.partnerName,

    ];

    const rawName = sources

      .filter(Boolean)

      .join(" ")

      .toUpperCase()

      .normalize("NFD")

      .replace(/[\u0300-\u036f]/g, "")

      .replace(/[+\_-]+/g, " ")

      .replace(/\s+/g, " ")

      .trim();

    if (rawName.includes("UNITEL") || rawName.includes("BAZZA")) return "UNITEL";

    if (rawName.includes("MOVICEL")) return "MOVICEL";

    if (rawName.includes("AFRICELL")) return "AFRICELL";

    if (rawName.includes("NETONE")) return "NETONE";

    if (

      rawName.includes("DSTV") ||

      rawName.includes("FAMILIA") ||

      dstvPlanNames.some((planName) => rawName.includes(planName))

    ) {

      return "DSTV";

    }

    if (rawName.includes("ZAP FIBRA")) return "ZAP FIBRA";

    if (rawName.includes("ZAP SAT")) return "ZAP_SAT";

    if (rawName.includes("ZAP MEDIA")) return "ZAP_MEDIA";

    if (rawName.includes("ZAP")) return "ZAP";

    if (rawName.includes("ENDE")) return "ENDE";

    if (rawName.includes("EPAL")) return "EPAL";

    if (rawName.includes("STAS")) return "STAS";

    if (rawName.includes("5LINHAS") || rawName.includes("CINCO")) return "5LINHAS";

    if (rawName.includes("PREMIERBET") || rawName.includes("PBET")) return "PREMIERBET";

    if (rawName.includes("BANTUBET")) return "BANTUBET";

    if (rawName.includes("ELEPHANTBET")) return "ELEPHANTBET";

    if (rawName.includes("AFRIBET")) return "AFRIBET";

    if (rawName.includes("MOBET")) return "MOBET";

    if (rawName.includes("MELBET")) return "MELBET";

    if (rawName.includes("KWANZABET")) return "KWANZABET";

    if (rawName.includes("888")) return "888BETS";

    if (rawName.includes("AMAZON")) return "AMAZON";

    if (rawName.includes("APPLE")) return "APPLE";

    if (rawName.includes("GOOGLE")) return "GOOGLE PLAY";

    if (rawName.includes("NETFLIX")) return "NETFLIX";

    if (rawName.includes("SPOTIFY")) return "SPOTIFY";

    if (rawName.includes("PLAYSTATION")) return "PLAYSTATION";

    if (rawName.includes("XBOX")) return "XBOX";

    if (rawName.includes("BOLT")) return "BOLT";

    if (rawName.includes("FLIXBUS")) return "FLIXBUS";

    return directProvider ?? null;

  };

  const getOperatorLogo = (operatorKey: string | null) => {

    if (!operatorKey) return null;

    const normalizedOperator = normalizeBrandKey(operatorKey);

    let brand = providerBranding[operatorKey.toUpperCase().trim()];

    if (!brand) {

      const matchingKey = Object.keys(providerBranding).find(key => {

        const normalizedKey = normalizeBrandKey(key);

        return (

          normalizedKey === normalizedOperator ||

          normalizedOperator.includes(normalizedKey) ||

          normalizedKey.includes(normalizedOperator)

        );

      });

      if (matchingKey) {

        brand = providerBranding[matchingKey];

      }

    }

    if (!brand?.logo) return null;

    const targetFileName = brand.logo.toLowerCase().trim();

    for (const path in rechargeImages) {

      if (path.toLowerCase().endsWith(targetFileName)) {

        return rechargeImages[path];

      }

    }

    const targetWithoutExtension = targetFileName.replace(/\.[^/.]+$/, "");

    for (const path in rechargeImages) {

      const fileName = path

        .split("/")

        .pop()

        ?.toLowerCase()

        .replace(/\.[^/.]+$/, "");

      if (fileName === targetWithoutExtension) {

        return rechargeImages[path];

      }

    }

    return null;

  };

  /**

   * =====================================================

   * IDENTIFICA UMA VENDA/RECARGA REALMENTE CONCLUÍDA

   * =====================================================

   *

   * Uma venda só entra nas estatísticas quando existe uma

   * Transaction financeira efetiva, com status PAID.

   *

   * Operações RUNNING/IN_PROGRESS/FAILED não possuem

   * Transaction financeira concluída e, portanto, não

   * podem aumentar o número de vendas.

   *

   * Taxas de levantamento também usam SERVICE_DEBIT, por

   * isso são excluídas pela descrição.

   */

  const isSuccessfulSale = (tx: DashboardTransaction) => {

    const type = String(tx.type || "").toUpperCase().trim();

    const status = String(tx.status || "").toUpperCase().trim();

    const description = String(tx.description || "").toLowerCase().trim();

    return (

      type === "SERVICE_DEBIT" &&

      status === "PAID" &&

      !description.includes("taxa")

    );

  };

  /**

   * Função criada para calcular o serviço mais vendido e atualizar o estado.

   * Só considera vendas efetivamente concluídas.

   */

  const calculateMostSoldService = (txs: DashboardTransaction[]) => {

    const successfulTransactions = txs.filter(isSuccessfulSale);

    if (successfulTransactions.length === 0) {

      setDynamicOperator("Sem dados");

      return;

    }

    const counts: Record<string, number> = {};

    for (const tx of successfulTransactions) {

      const operator = getOperatorName(tx);

      if (operator) {

        counts[operator] = (counts[operator] || 0) + 1;

      }

    }

    const entries = Object.entries(counts);

    if (entries.length === 0) {

      setDynamicOperator("Sem dados");

      return;

    }

    entries.sort((a, b) => b[1] - a[1]);

    setDynamicOperator(entries[0][0]);

  };

  async function loadStats() {

    try {

      // Carrega em paralelo os indicadores do servidor e a primeira página.

      const [statsData, firstPage] = await Promise.all([

        dashboardService.getStats(),

        TransactionService.paginate(1, 20)

      ]);

      const initialTransactions: DashboardTransaction[] = [

        ...firstPage.transactions

      ];

      setStats(statsData);
      setTransactions(initialTransactions.slice(0, 5));
      setSuccessfulSales(initialTransactions.filter(isSuccessfulSale).length);
      calculateMostSoldService(initialTransactions);

      // Mostra o Painel assim que os dados essenciais chegam.
      // O histórico completo é processado em segundo plano para não bloquear a tela.
      setLoading(false);

      let currentPage = firstPage.pagination.page;
      let hasNextPage = firstPage.pagination.hasNextPage;
      const allTransactions = [...initialTransactions];

      try {

        while (hasNextPage) {

          const nextPage = await TransactionService.paginate(currentPage + 1, 20);

          allTransactions.push(...nextPage.transactions);
          currentPage = nextPage.pagination.page;
          hasNextPage = nextPage.pagination.hasNextPage;

        }

        // Atualiza os indicadores globais depois de terminar a leitura do histórico.
        setSuccessfulSales(allTransactions.filter(isSuccessfulSale).length);
        calculateMostSoldService(allTransactions);

      } catch (historyError) {

        // O Painel essencial já está disponível; uma falha no histórico adicional
        // não deve bloquear a interface nem apresentar erro de carregamento geral.
        console.error("Erro ao completar o histórico do Painel:", historyError);

      }

    } catch (error) {

      console.error(error);

      toast.error("Erro ao carregar dashboard");

    } finally {

      setLoading(false);

    }

  }

  const getLastOperationName = (tx?: DashboardTransaction) => {

    if (!tx) return "Sem movimentos";

    const metadata = tx.metadata;
    const planName =
      metadata?.planName ??
      metadata?.plan ??
      metadata?.serviceName ??
      metadata?.serviceGroupName;

    const rawName = String(planName || tx.description || tx.type || "").trim();

    return rawName
      .replace(/^\s*(compra|recarga|pagamento)\s+(de|do|da)\s+/i, "")
      .replace(/^\s*(compra|recarga|pagamento)\s+/i, "")
      .trim() || "Sem movimentos";

  };

  const openTransaction = (id: number) => {

    navigate(`/transactions/${id}`);

  };

  const cards = [

    {

      title: "Saldo Atual",

      value: loading

        ? null

        : `${Number(stats?.balance || 0).toLocaleString("pt-PT")} Kz`,

      valueColor: "text-cyan-300"

    },

    {

      title: "Total Gasto",

      value: loading

        ? null

        : `${Number(stats?.totalSpent || 0).toLocaleString("pt-PT")} Kz`,

      valueColor: "text-white"

    },

    {

      title: "Total Recargas",

      value: loading

        ? null

        : String(successfulSales),

      valueColor: "text-white"

    },

    {

      title: "Requisições",

      value: loading ? null : String(stats?.totalRequests || 0),

      valueColor: "text-white"

    },

    {

      title: "Mais Vendido",

      value: loading ? null : dynamicOperator,

      valueColor: "text-cyan-300"

    },
    {
      title: "Última Operação",
      value: loading
        ? null
        : getLastOperationName(transactions[0]),
      valueColor: "text-emerald-300"
    }

  ];

  // Agrupa os últimos movimentos por data, seguindo a organização de Transaction.tsx.
  const groupedTransactions = transactions.reduce((groups, tx) => {
    const dateKey = new Date(tx.createdAt).toLocaleDateString("pt-AO", {
      day: "2-digit",
      month: "short"
    });
    (groups[dateKey] ??= []).push(tx);
    return groups;
  }, {} as Record<string, DashboardTransaction[]>);

  return (

    <div className="min-h-screen w-full bg-[#081d28] text-[#e0f2fe] flex flex-col font-sans antialiased selection:bg-cyan-500/20">

      {/* CONTEÚDO */}

      <main className="flex-1 overflow-x-hidden pb-32">

        {/* INDICADORES PRINCIPAIS */}

        <section className="px-4 sm:px-6 pt-5">

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-px overflow-hidden rounded-2xl border border-cyan-500/15 bg-cyan-500/10">

            {cards.map((item) => (

              <div

                key={item.title}

                className="min-h-[104px] bg-[#0e364a] px-4 py-4 sm:px-5 sm:py-5 flex flex-col justify-between transition-colors hover:bg-[#124158]"

              >

                <div className="flex items-start justify-between gap-3">

                  <p className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">

                    {item.title}

                  </p>

                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-cyan-400/15 bg-cyan-400/[0.08] text-cyan-300">

                    {item.title === "Saldo Atual" ? <Wallet size={16} /> :
                     item.title === "Total Gasto" ? <CreditCard size={16} /> :
                     item.title === "Total Recargas" ? <Smartphone size={16} /> :
                     item.title === "Requisições" ? <Activity size={16} /> :
                     item.title === "Mais Vendido" ? <TrendingUp size={16} /> :
                     <Clock3 size={16} />}

                  </span>

                </div>

                {loading ? (

                  <div className="h-6 w-2/3 rounded-md bg-white/[0.07] animate-pulse" />

                ) : (

                  <p

                    className={`text-base sm:text-lg font-semibold tracking-tight truncate ${item.valueColor}`}

                    title={String(item.value ?? "")}

                  >

                    {item.value}

                  </p>

                )}

              </div>

            ))}

          </div>

        </section>

        {/* ÚLTIMAS TRANSAÇÕES — mesma estrutura de linhas de Transaction.tsx */}
        <section className="px-4 sm:px-6 pt-5">
          <div className="mx-auto w-full max-w-3xl space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-white">Últimas transações</h2>
                <p className="mt-0.5 text-[10px] text-cyan-100/45">Movimentos recentes da conta</p>
              </div>
              <button
                type="button"
                onClick={() => navigate("/transactions")}
                className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 transition hover:text-white"
              >
                Ver tudo
              </button>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map(index => (
                  <div key={index} className="flex animate-pulse items-center justify-between gap-3 border-b border-cyan-500/10 py-4">
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="h-10 w-10 shrink-0 rounded-lg bg-[#144863]" />
                      <div className="space-y-2">
                        <div className="h-3 w-36 rounded bg-[#144863]" />
                        <div className="h-2.5 w-20 rounded bg-[#144863]/60" />
                      </div>
                    </div>
                    <div className="h-3 w-20 rounded bg-[#144863]" />
                  </div>
                ))}
              </div>
            ) : Object.keys(groupedTransactions).length === 0 ? (
              <div className="border-y border-cyan-500/10 py-12 text-center text-xs font-medium text-cyan-200/55">
                Nenhuma movimentação recente encontrada.
              </div>
            ) : (
              Object.entries(groupedTransactions).map(([date, dailyTransactions]) => (
                <div key={date} className="space-y-3">
                  <div className="flex items-center gap-3 pt-1">
                    <span className="shrink-0 font-mono text-[10px] font-black uppercase tracking-wider text-cyan-300/60">{date}</span>
                    <div className="h-px flex-1 bg-cyan-500/10" />
                  </div>

                  {dailyTransactions.map((tx) => {
                    const typeUpper = String(tx.type || "").toUpperCase();
                    const descriptionLower = String(tx.description || "").toLowerCase();
                    const isGift = typeUpper === "GIFT";
                    const isCommission = typeUpper === "COMMISSION";
                    const isOut = !isGift && !isCommission && (
                      descriptionLower.includes("compra") ||
                      typeUpper.includes("SPENT") || typeUpper.includes("OUT") ||
                      typeUpper.includes("WITHDRAW") || typeUpper.includes("PAYMENT") ||
                      typeUpper.includes("DEBIT")
                    );
                    const operatorKey = getOperatorName(tx);
                    const isEmateaOperation = isGift || isCommission || typeUpper === "DEPOSIT" ||
                      typeUpper.includes("DEPOSIT") || typeUpper === "WITHDRAW" ||
                      typeUpper.includes("WITHDRAW") || typeUpper === "FEE" ||
                      typeUpper === "CHARGE" || typeUpper === "SERVICE_FEE" ||
                      (typeUpper === "SERVICE_DEBIT" && descriptionLower.includes("taxa")) ||
                      descriptionLower.includes("wallet deposit") || descriptionLower.includes("depósito") ||
                      descriptionLower.includes("deposito");
                    const logoSrc = isCommission ? null : isEmateaOperation ? "/logo.png" : getOperatorLogo(operatorKey);
                    const dateTime = new Date(tx.createdAt);
                    const displayName = isGift || isCommission
                      ? (tx.description?.trim() || tx.type)
                      : getLastOperationName(tx);

                    return (
                      <button
                        key={`${tx.type}-${tx.id}`}
                        type="button"
                        onClick={() => openTransaction(tx.id)}
                        className="flex w-full items-center gap-3 border-b border-cyan-500/10 py-3.5 text-left transition-colors hover:bg-[#0e364a]/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-400"
                      >
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden border ${
                          isGift ? "rounded-full border-cyan-400/20 bg-transparent p-0" :
                          isCommission ? "rounded-lg border-cyan-500/30 bg-cyan-500/10 text-cyan-300" :
                          logoSrc ? "rounded-lg border-cyan-500/30 bg-white" :
                          isOut ? "rounded-lg border-rose-500/30 bg-rose-500/10 text-rose-400" :
                          "rounded-lg border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
                        }`}>
                          {isCommission ? (
                            <CoinsIcon size={19} weight="duotone" />
                          ) : logoSrc ? (
                            <img src={logoSrc} alt={isEmateaOperation ? "EMATEA" : operatorKey ?? "Operadora"}
                              className={`h-full w-full object-contain p-1 ${isGift ? "rounded-full" : ""}`} loading="lazy" />
                          ) : (
                            <span className="text-[9px] font-semibold uppercase text-white/45">{operatorKey ? operatorKey.slice(0, 3) : "TX"}</span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="whitespace-normal break-words text-[12px] font-extrabold uppercase leading-snug tracking-wide text-white">
                            {displayName}
                          </p>
                          <div className="mt-1 flex min-w-0 items-center gap-2 text-[10px] text-cyan-200/70">
                            <span className="shrink-0 font-mono">
                              {dateTime.toLocaleTimeString("pt-AO", { hour: "2-digit", minute: "2-digit" })}
                            </span>
                            {operatorKey && !isCommission && (
                              <span className="truncate font-semibold uppercase tracking-wide">
                                {operatorKey === "DSTV" ? "DStv" : operatorKey.replace(/_/g, " ")}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="shrink-0 pl-2 text-right">
                          <p className={`whitespace-nowrap font-mono text-xs font-bold tabular-nums ${
                            isGift ? "text-emerald-400" : isOut ? "text-rose-400" : "text-cyan-300"
                          }`}>
                            {isOut ? "-" : "+"}{Number(tx.amount).toLocaleString("pt-AO")} {tx.currency === "USDT" ? "USDT" : "Kz"}
                          </p>
                          <span className="mt-1 inline-block rounded border border-cyan-500/30 bg-[#144863] px-1.5 py-0.5 text-[8px] font-black uppercase tracking-wide text-cyan-300/70">
                            {tx.currency || "AOA"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </section>

        <div className="h-8" />

      </main>

    </div>

  );

}