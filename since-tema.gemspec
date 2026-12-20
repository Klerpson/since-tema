# frozen_string_literal: true

Gem::Specification.new do |spec|
  spec.name     = "since-tema"
  spec.version  = "0.11.11"
  spec.authors  = ["Since Marketing"]
  spec.summary  = "Tema de Jekyll compartido por los sitios de Since en Colombia, Ecuador y México."
  spec.license  = "Nonstandard"
  spec.files    = Dir["{_layouts,_includes,_data,_sass,assets}/**/*", "LEEME.md"]
  spec.required_ruby_version = ">= 3.1"
  spec.add_runtime_dependency "jekyll", ">= 4.3", "< 5.0"
end
