import yaml
import os
from typing import Dict, Any
from pathlib import Path

class PromptLoader:
    def __init__(self):
        self.prompts_dir = Path(__file__).parent.parent / "prompts"
        self._loaded_prompts = {}
    
    def load_prompt_config(self, agent_name: str) -> Dict[str, Any]:
        """Load prompt configuration for a specific agent"""
        if agent_name in self._loaded_prompts:
            return self._loaded_prompts[agent_name]
        
        config_file = self.prompts_dir / f"{agent_name.lower()}.yaml"
        
        if not config_file.exists():
            raise FileNotFoundError(f"Prompt config not found: {config_file}")
        
        with open(config_file, 'r', encoding='utf-8') as f:
            config = yaml.safe_load(f)
            self._loaded_prompts[agent_name] = config
            return config
    
    def get_prompt(self, agent_name: str, prompt_key: str, **kwargs) -> str:
        """Get a specific prompt with variable substitution"""
        config = self.load_prompt_config(agent_name)
        
        # Navigate to the prompt using dot notation (e.g., "script_generation.main_prompt")
        keys = prompt_key.split('.')
        prompt_template = config
        
        for key in keys:
            if isinstance(prompt_template, dict) and key in prompt_template:
                prompt_template = prompt_template[key]
            else:
                raise KeyError(f"Prompt key '{prompt_key}' not found in {agent_name} config")
        
        if not isinstance(prompt_template, str):
            raise ValueError(f"Prompt template for '{prompt_key}' is not a string")
        
        # Substitute variables
        try:
            return prompt_template.format(**kwargs)
        except KeyError as e:
            raise ValueError(f"Missing required variable in prompt: {e}")
    
    def get_error_message(self, agent_name: str, error_key: str) -> str:
        """Get error message for a specific agent and error type"""
        config = self.load_prompt_config(agent_name)
        return config.get('error_messages', {}).get(error_key, f"Unknown error: {error_key}")
    
    def get_quality_standards(self, agent_name: str, standards_key: str) -> list:
        """Get quality standards for a specific agent"""
        config = self.load_prompt_config(agent_name)
        return config.get(standards_key, {}).get('quality_standards', [])
    
    def get_forbidden_styles(self, agent_name: str) -> list:
        """Get forbidden styles for image generation"""
        config = self.load_prompt_config(agent_name)
        return config.get('image_generation', {}).get('forbidden_styles', [])

# Global prompt loader instance
prompt_loader = PromptLoader() 