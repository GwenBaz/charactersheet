interface EffectValidity{
	is_valid : boolean, 
    error : string[] | null
}

@Injectable({ providedIn: 'root' })
class EffectService {
	readonly validEffectRegex =/^[a-z ]+[-+][0-9]+(?::[a-z ]+)?(?:\[[a-z ]+\])?$/;

	public areEffectsValid(effects: string): EffectValidity {
		// remove accents
		let tmp = effects.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
		tmp = tmp.toLowerCase();
		const list_effects = tmp.split(",");
		let error: EffectValidity = { is_valid: true, error: [] };
		for (let i = 0; i < list_effects.length; i++) {
			let effect = list_effects[i].trim()
			const isValid = this.isEffectValid(effect);
			if (!isValid) {
				error.is_valid = false;
				error.error?.push(effect);
			}
		}
		return error;
	}

	public isEffectValid(effect: string): boolean {
		return this.validEffectRegex.test(effect);
	}

	public toCanonicalForm(effect: string): string {
		return "";
	}
}
