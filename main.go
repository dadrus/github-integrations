package main

import (
	"fmt"
	"io"
	"os"

	"github.com/goccy/go-json"

	"github.com/dadrus/github-integrations/version"
)

func run(out io.Writer) error {
	res, err := json.Marshal(map[string]any{"bar": "moo"})
	if err != nil {
		return err
	}

	_, err = fmt.Fprintf(out, "Current Version:  %s\n%s\n", version.Version, res)

	return err
}

func main() {
	if err := run(os.Stdout); err != nil {
		fmt.Fprintln(os.Stderr, err)
	}
}
