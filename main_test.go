package main

import (
	"bytes"
	"testing"

	"github.com/dadrus/github-integrations/version"
)

func TestRun(t *testing.T) {
	var out bytes.Buffer

	if err := run(&out); err != nil {
		t.Fatal(err)
	}

	want := "Current Version:  " + version.Version + "\n{\"bar\":\"moo\"}\n"
	if got := out.String(); got != want {
		t.Errorf("unexpected output: %q, want %q", got, want)
	}
}
