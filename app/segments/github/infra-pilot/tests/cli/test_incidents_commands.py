"""Unit tests for the `ipilot incident` command group."""

import importlib
from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest
from typer.testing import CliRunner


@pytest.fixture
def client():
    return MagicMock()


@pytest.fixture
def runner(client, monkeypatch, tmp_path):
    module = importlib.import_module("cli.ipilot.commands.incidents")
    monkeypatch.setattr(module, "_get_client", lambda ctx: client)
    config_dir = tmp_path / ".ipilot"
    monkeypatch.setattr("cli.ipilot.config.CONFIG_DIR", str(config_dir))
    monkeypatch.setattr(
        "cli.ipilot.config.CONFIG_FILE", str(config_dir / "config.json")
    )
    return CliRunner()


@pytest.fixture
def invoke(runner):
    from cli.ipilot.main import app as main_app

    return lambda args, **kwargs: runner.invoke(main_app, args, **kwargs)


class TestIncidents:
    def test_list(self, client, invoke):
        client.list_incidents.return_value = {"incidents": []}
        result = invoke(["incident", "list"])
        assert result.exit_code == 0
        client.list_incidents.assert_called_once_with(status=None, service=None)

    def test_list_plain(self, client, invoke):
        client.list_incidents.return_value = []
        result = invoke(["incident", "list", "--status", "open"])
        assert result.exit_code == 0
        client.list_incidents.assert_called_once_with(status="open", service=None)

    def test_show(self, client, invoke):
        client.get_incident.return_value = {"id": "inc-1"}
        result = invoke(["incident", "show", "inc-1"])
        assert result.exit_code == 0
        client.get_incident.assert_called_once_with("inc-1")

    def test_create(self, client, invoke):
        client.create_incident.return_value = {"id": "inc-1"}
        result = invoke(
            ["incident", "create", "payments", "checkout 500s", "--severity", "critical"]
        )
        assert result.exit_code == 0
        client.create_incident.assert_called_once_with(
            "payments", "checkout 500s", "critical", "", ""
        )

    def test_ack(self, client, invoke):
        client.set_incident_status.return_value = {"status": "acknowledged"}
        result = invoke(["incident", "ack", "inc-1", "--actor", "alice"])
        assert result.exit_code == 0
        client.set_incident_status.assert_called_once_with(
            "inc-1", "acknowledged", actor="alice"
        )

    def test_resolve(self, client, invoke):
        client.set_incident_status.return_value = {"status": "resolved"}
        result = invoke(["incident", "resolve", "inc-1", "--note", "fixed"])
        assert result.exit_code == 0
        client.set_incident_status.assert_called_once_with(
            "inc-1", "resolved", note="fixed", actor=""
        )

    def test_note(self, client, invoke):
        client.add_incident_note.return_value = {"ok": True}
        result = invoke(["incident", "note", "inc-1", "looking"])
        assert result.exit_code == 0
        client.add_incident_note.assert_called_once_with("inc-1", "looking", "")

    def test_assign(self, client, invoke):
        client.assign_incident.return_value = {"owner": "dave"}
        result = invoke(["incident", "assign", "inc-1", "dave"])
        assert result.exit_code == 0
        client.assign_incident.assert_called_once_with("inc-1", "dave", "")

    def test_escalate(self, client, invoke):
        client.escalate_incident.return_value = {"escalated": True}
        result = invoke(["incident", "escalate", "inc-1", "--force"])
        assert result.exit_code == 0
        client.escalate_incident.assert_called_once_with("inc-1", "", True)

    def test_postmortem(self, client, invoke):
        client.get_postmortem_draft.return_value = {"draft": True}
        result = invoke(["incident", "postmortem", "inc-1"])
        assert result.exit_code == 0
        client.get_postmortem_draft.assert_called_once_with("inc-1")


class TestGetClient:
    def test_reads_config(self, monkeypatch):
        module = importlib.import_module("cli.ipilot.commands.incidents")
        captured = {}

        def fake_load_config(profile=None):
            captured["profile"] = profile
            return {"api_url": "http://x/", "token": "t"}

        monkeypatch.setattr(module, "load_config", fake_load_config)
        api = module._get_client(SimpleNamespace(obj={"profile": "p1"}))
        assert captured == {"profile": "p1"}
        assert api.base_url == "http://x"
