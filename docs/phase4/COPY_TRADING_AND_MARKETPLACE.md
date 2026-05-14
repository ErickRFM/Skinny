# Copy Trading and Marketplace

## Copy Trading

`copy-trading` mirrors leader trades into follower requests with:

- allocation percentage
- max notional cap
- drawdown-sensitive risk scale
- dry-run default
- tenant partitioning

Events:

- `copy.follow.created`
- `copy.mirror.requested`
- `copy.mirror.executed`

## Marketplace

`strategy-marketplace` turns backtest results into marketplace strategies. Verification requires walk-forward quality and controlled drawdown.

Foundation includes:

- strategy publication
- verified creators
- licensing
- monthly price
- revenue share
- versioning hooks

Next production step: persist strategy source, immutable version manifests and licensing ledger in MongoDB.
