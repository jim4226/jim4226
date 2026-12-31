"""Compare two simulated Unitree H1 policies, giving each test walker equal weight."""

import argparse
import csv
import json
import math
from pathlib import Path
from statistics import mean
from urllib.request import urlopen

HERE = Path(__file__).resolve().parent
SOURCE = "https://jaronm.com/projects/human-walk/walks.json"


def read_pairs(file):
    """Read one paired result per walker. Missing observations are never zeroes."""
    reader = csv.reader(file)
    if next(reader, []) != ["walker", "one", "many"]:
        raise ValueError("Expected the columns walker,one,many")
    pairs = {}
    for walker, one, many in reader:
        if not walker.isdigit() or walker in pairs:
            raise ValueError(f"Invalid or duplicate walker ID: {walker!r}")
        rates = float(one), float(many)
        if not all(0 <= r <= 1 for r in rates):
            raise ValueError(f"Completion must be between 0 and 1 for walker {walker}")
        pairs[walker] = rates
    if len(pairs) < 2:
        raise ValueError("Need at least two walkers for leave-one-out analysis")
    return pairs


def check_source(pairs, results):
    """Check every pair against the same walker in both source records."""
    if results["people"] != len(pairs):
        raise ValueError("The source reports a different number of walkers")
    for column, key in enumerate(("one", "many")):
        policy = results["policies"][key]
        rates = {walker: pair[column] for walker, pair in pairs.items()}
        if rates != policy["finished_each"]:
            raise ValueError(f"Source walker IDs or completion rates differ for {key}")
        if not math.isclose(mean(rates.values()), policy["finished"], abs_tol=1e-12):
            raise ValueError(f"Source mean differs for {key}")


def differences(pairs):
    gains = {i: many - one for i, (one, many) in pairs.items()}
    # Drop the same walker from both policies. Keep the training sets fixed.
    without = {i: mean(v for k, v in gains.items() if k != i) for i in gains}
    return gains, without


def report(pairs):
    gains, without = differences(pairs)
    print("Walker       One     Many    Gain (pp)    Mean gain without walker (pp)")
    for walker in sorted(pairs, key=int):
        one, many = pairs[walker]
        print(f"{walker:>6}  {one:>8.1%} {many:>8.1%} {100*gains[walker]:>11.1f}"
              f" {100*without[walker]:>32.1f}")
    one_mean, many_mean = map(mean, zip(*pairs.values()))
    print(f"\nMean across {len(pairs)} walkers: {one_mean:.1%} vs {many_mean:.1%}")
    print(f"Paired difference (many minus one): {100*mean(gains.values()):+.1f} pp")
    wins = sum(v > 0 for v in gains.values())
    ties = sum(v == 0 for v in gains.values())
    print(f"Many: {wins} higher, {ties} tied, {len(pairs)-wins-ties} lower")
    print(f"Omitting one walker at a time: {100*min(without.values()):+.1f} "
          f"to {100*max(without.values()):+.1f} pp")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check-source", action="store_true",
                        help="Compare the snapshot with the live public JSON")
    args = parser.parse_args()
    try:
        with (HERE / "completion.csv").open(encoding="utf-8", newline="") as file:
            pairs = read_pairs(file)
        if args.check_source:
            with urlopen(SOURCE, timeout=15) as response:
                check_source(pairs, json.load(response)["results"])
            print("Walker IDs, rates and means match the public source.\n")
    except (OSError, ValueError, KeyError, TypeError, csv.Error) as error:
        parser.error(str(error))
    report(pairs)


if __name__ == "__main__":
    main()
