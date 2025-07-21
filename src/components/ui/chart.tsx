"use client"

import * as React from "react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend as LegendPrimitive,
  Line,
  LineChart,
  Pie,
  PieChart,
  RadialBar,
  RadialBarChart,
  Rectangle,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip as TooltipPrimitive,
  XAxis,
  YAxis,
  LegendProps,
  TooltipProps,
} from "recharts"
import type {
  NameType,
  ValueType,
} from "recharts/types/component/DefaultTooltipContent"
import type { ContentType } from "recharts/types/component/Tooltip"
import type { PieLabel } from "recharts/types/polar/Pie"

import { cn } from "@/lib/utils"

// Chart Container
const ChartContainer = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div"> & {
    config: ChartConfig
    children: React.ComponentProps<
      typeof ResponsiveContainer
    >["children"]
  }
>(({ id, className, children, config, ...props }, ref) => {
  const chartContainerId = `chart-container-${id}`
  const isMounted = React.useRef(false)

  React.useEffect(() => {
    isMounted.current = true
  }, [])

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-chart
        ref={ref}
        id={chartContainerId}
        className={cn(
          "flex aspect-video justify-center text-xs [&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border/50 [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-layer]:outline-none [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-radial-bar-background-sector]:fill-muted [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border [&_.recharts-sector[stroke='#fff']]:stroke-transparent [&_.recharts-sector]:outline-none [&_.recharts-surface]:outline-none",
          className
        )}
        {...props}
      >
        <ResponsiveContainer>
          {isMounted.current ? children : null}
        </ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  )
})
ChartContainer.displayName = "Chart"

// Chart Context
type ChartConfig = {
  [k in string]: {
    label?: React.ReactNode
    icon?: React.ComponentType
  } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<string, string> }
  )
}

const ChartContext = React.createContext<{
  config: ChartConfig
}>({
  config: {},
})

function useChart() {
  const context = React.useContext(ChartContext)

  if (!context) {
    throw new Error("useChart must be used within a <ChartContainer />")
  }

  return context
}

// Chart Tooltip
const ChartTooltip = TooltipPrimitive

export type ChartTooltipProps = Pick<
  TooltipProps<ValueType, NameType>,
  "active" | "payload" | "label"
> &
  React.ComponentProps<"div">

const ChartTooltipContent = ({
  active,
  payload,
  label,
  ...props
}: any) => {
  const { config } = useChart()

  const tooltipLabel = React.useMemo(() => {
    if (!label || typeof label !== "string") {
      return null
    }

    const item = config[label] as {
      label: string
    } | undefined

    if (item?.label) {
      return item.label
    }

    if (label.includes(" - ")) {
      return label
        .split(" - ")
        .map((part) => {
          const item = config[part] as {
            label: string
          } | undefined
          return item?.label || part
        })
        .join(" - ")
    }

    return label
  }, [label, config])

  if (!active || !payload?.length) {
    return null
  }

  return (
    <div
      className={cn(
        "grid min-w-[8rem] items-start gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl"
      )}
      {...props}
    >
      {tooltipLabel ? (
        <div className="font-medium">{tooltipLabel}</div>
      ) : null}
      <div className="grid gap-1.5">
        {payload.map((item, i) => {
          const key = `${item.name}-${i}`
          const itemConfig = config[item.name as string]
          const Indicator = itemConfig?.icon || item.color

          return (
            <div
              key={key}
              className="flex w-full items-center gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5 [&>svg]:text-muted-foreground"
            >
              {Indicator && typeof Indicator === "string" ? (
                <div
                  className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                  style={{
                    backgroundColor: Indicator,
                  }}
                />
              ) : Indicator ? (
                <Indicator />
              ) : null}
              <div
                className={cn(
                  "flex flex-1 justify-between leading-none",
                  itemConfig?.label ? "items-start" : "items-center"
                )}
              >
                <div className="grid gap-1.5">
                  {itemConfig?.label || item.name}
                </div>
                {item.value ? (
                  <div className="font-medium tabular-nums">
                    {item.value.toLocaleString()}
                  </div>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// Chart Legend
const ChartLegend = React.forwardRef<
  HTMLDivElement,
  ChartLegendProps
>(({ className, name, ...props }, ref) => {
  const { config } = useChart()
  const { payload } = props
  const legendConfig = config[name || ""]

  if (!payload?.length) {
    return null
  }

  return (
    <ChartLegendContent
      ref={ref}
      className={className}
      {...legendConfig}
      {...props}
    />
  )
})
ChartLegend.displayName = "ChartLegend"

export type ChartLegendItem = {
  color: string
  value: string
  payload?: {
    [key: string]: unknown
  }
  inactive?: boolean
}

export type ChartLegendProps = React.ComponentProps<"div"> &
  Pick<LegendProps, "payload" | "verticalAlign"> & {
    hide?: boolean
    onItemClick?: (item: ChartLegendItem) => void
    icon?: React.ComponentType<any>
    name?: string
  }

const ChartLegendContent = ({ payload, ...props }: any) => {
  const { config } = useChart()
  const { verticalAlign, align, icon: Icon } = props
  const legendConfig = config[props.name || ""]

  return (
    <div
      className={cn(
        "flex items-center",
        verticalAlign === "top" ? "pb-3" : "pt-3",
        align === "center"
          ? "justify-center"
          : align === "right"
            ? "justify-end"
            : "justify-start",
        props.className
      )}
    >
      <div className="flex items-center gap-3">
        {payload?.map((item: ChartLegendItem) => {
          const key = `${item.value}-${item.color}`
          const itemConfig = Object.values(config).find(
            (configItem) => configItem.label === item.value
          )
          const color =
            item.color === "hsl(var(--foreground))"
              ? "hsl(var(--primary))"
              : item.color
          const Indicator = itemConfig?.icon || Icon

          return (
            <div
              key={key}
              data-active={!item.inactive}
              className="flex items-center gap-1.5 text-muted-foreground data-[active=true]:text-foreground"
            >
              {Indicator && typeof Indicator === "string" ? (
                <div
                  className="h-2 w-2 shrink-0 rounded-[2px]"
                  style={{
                    backgroundColor: color,
                  }}
                />
              ) : Indicator ? (
                <Indicator className="h-3 w-3" />
              ) : (
                <div
                  className="h-2 w-2 shrink-0 rounded-[2px]"
                  style={{
                    backgroundColor: color,
                  }}
                />
              )}
              {item.value}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// Chart Style
const ChartStyle = ({
  id,
  config,
}: {
  id: string
  config: ChartConfig
}) => {
  const styleString = React.useMemo(() => {
    return Object.entries(config)
      .map(([key, config]) => {
        const color =
          config.color ||
          (config.theme
            ? `hsl(var(--chart-${Object.keys(config.theme)[0]}))`
            : `hsl(var(--chart-1))`)

        return `
[data-chart] .${key} {
  --color: ${color};
}
`
      })
      .join("\n")
  }, [config])

  return <style data-chart-style-id={id}>{styleString}</style>
}

export {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  ChartStyle,
  ChartContext,
  useChart,
  // Re-export primitives
  AreaChart,
  BarChart,
  LineChart,
  PieChart,
  RadialBarChart,
  ScatterChart,
  Area,
  Bar,
  Line,
  Pie,
  RadialBar,
  Scatter,
  CartesianGrid,
  XAxis,
  YAxis,
  Rectangle,
}
export type { ChartConfig }