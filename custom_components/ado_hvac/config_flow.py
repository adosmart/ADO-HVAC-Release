"""One entry per EP-W202 indoor-side TCP endpoint."""
import asyncio
import voluptuous as vol
from homeassistant import config_entries
from homeassistant.core import callback
from homeassistant.helpers import config_validation as cv
from . import DOMAIN


class AdoFlow(config_entries.ConfigFlow, domain=DOMAIN):
    VERSION = 1

    @staticmethod
    @callback
    def async_get_options_flow(config_entry):
        return ControlOptions()

    async def async_step_user(self, user_input=None):
        errors = {}
        if user_input is not None:
            host = user_input["host"].strip().lower()
            port = user_input["port"]
            await self.async_set_unique_id(f"{host}:{port}")
            self._abort_if_unique_id_configured()
            try:
                if not host or not user_input["name"].strip():
                    raise ValueError
                _, writer = await asyncio.wait_for(asyncio.open_connection(host, port), 5)
                writer.close()
            except (OSError, ValueError, UnicodeError):
                errors["base"] = "cannot_connect"
            else:
                return self.async_create_entry(
                    title=user_input["name"].strip(), data={**user_input, "host": host})
        return self.async_show_form(step_id="user", errors=errors, data_schema=vol.Schema({
            vol.Required("name", default="ADO HVAC"): str,
            vol.Required("host"): str,
            vol.Required("port", default=4197): cv.port,
            vol.Required("control", default=False): bool,
        }))


class ControlOptions(config_entries.OptionsFlow):
    async def async_step_init(self, user_input=None):
        if user_input is not None:
            return self.async_create_entry(title="", data={**self.config_entry.options, **user_input})
        e = self.config_entry
        enabled = e.options.get("control", e.data.get("control", False))
        return self.async_show_form(step_id="init", data_schema=vol.Schema({
            vol.Required("control", default=enabled): bool,
        }))

